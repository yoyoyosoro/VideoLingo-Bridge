"""Download and archive endpoints over the existing output/ and history/ folders."""

from __future__ import annotations

import os
import zipfile
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

router = APIRouter(prefix="/api", tags=["files"])

OUTPUT = Path("output")

# (file name, translation key, group)
CATALOG: list[tuple[str, str, str]] = [
    ("src.srt", "Original", "subtitle"),
    ("trans.srt", "Translation", "subtitle"),
    ("src_trans.srt", "Original + Translation", "subtitle"),
    ("trans_src.srt", "Translation + Original", "subtitle"),
    ("output_sub.mp4", "Burned-in subtitles video", "video"),
    ("output_dub.mp4", "Dubbed video", "video"),
    ("dub.mp3", "Dubbing audio", "audio"),
]


def _label(key: str) -> str:
    try:
        from translations.translations import translate

        value = translate(key)
        return value if value and value != key else key
    except Exception:
        return key


@router.get("/downloads")
def downloads():
    items = []
    for name, key, group in CATALOG:
        path = OUTPUT / name
        if not path.exists():
            continue
        items.append(
            {
                "name": name,
                "label": _label(key),
                "group": group,
                "size": path.stat().st_size,
                "mtime": int(path.stat().st_mtime),
                "url": f"/api/downloads/{name}",
            }
        )
    return {"items": items}


@router.get("/downloads/{name}")
def download_file(name: str):
    allowed = {item[0] for item in CATALOG}
    if name not in allowed:
        raise HTTPException(status_code=404, detail="文件不在可下载列表中")
    path = OUTPUT / name
    if not path.exists():
        raise HTTPException(status_code=404, detail="文件不存在")
    return FileResponse(path, filename=name)


class ZipBody(BaseModel):
    names: list[str]


@router.post("/downloads/zip")
def download_zip(body: ZipBody):
    subtitles = {"src.srt", "trans.srt", "src_trans.srt", "trans_src.srt"}
    selected = [name for name in body.names if name in subtitles and (OUTPUT / name).exists()]
    if not selected:
        raise HTTPException(status_code=400, detail="没有可打包的字幕文件")

    base = "subtitles"
    try:
        from core._1_ytdlp import get_input_download_name

        base = str(get_input_download_name()).rsplit(".", 1)[0] or base
    except Exception:
        pass

    target = OUTPUT / f"{base}_subtitles.zip"
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as archive:
        for name in selected:
            archive.write(OUTPUT / name, arcname=name)
    return FileResponse(target, filename=target.name, media_type="application/zip")


@router.post("/archive")
def archive():
    from core.utils.onekeycleanup import cleanup

    cleanup()
    return {"ok": True}


@router.post("/dubbing/delete")
def delete_dubbing():
    from core.utils.delete_retry_dubbing import delete_dubbing_files

    delete_dubbing_files()
    return {"ok": True}
