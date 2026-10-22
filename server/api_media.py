"""Media endpoints: detect, upload, download-by-URL, official SRT."""

from __future__ import annotations

import mimetypes
import os
import re
import shutil
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse
from pydantic import BaseModel

from . import state, tasks_service

router = APIRouter(prefix="/api/media", tags=["media"])

SRT_PATH = Path("output/log/source_input.srt")
SRT_NAME_PATH = Path("output/log/source_input.name")


def _allowed_formats() -> tuple[set[str], set[str]]:
    from core.utils.config_utils import load_key

    return (
        {str(item).lower().lstrip(".") for item in load_key("allowed_video_formats")},
        {str(item).lower().lstrip(".") for item in load_key("allowed_audio_formats")},
    )


def _source_srt_name() -> str | None:
    if not SRT_PATH.exists():
        return None
    if SRT_NAME_PATH.exists():
        try:
            return SRT_NAME_PATH.read_text(encoding="utf-8").strip() or SRT_PATH.name
        except OSError:
            pass
    return SRT_PATH.name


@router.get("")
def media():
    info = tasks_service.media_info()
    size = None
    if info.get("loaded"):
        try:
            size = os.path.getsize(info["path"])
        except OSError:
            size = None
    info["size"] = size
    info["official_srt"] = tasks_service.official_mode()
    info["source_srt_name"] = _source_srt_name()
    return info


@router.get("/file")
def media_file():
    """Stream the loaded media; FileResponse handles Range requests for seeking."""
    info = tasks_service.media_info()
    if not info.get("loaded"):
        raise HTTPException(status_code=404, detail="还没有载入媒体文件")
    path = Path(info["path"])
    if not path.exists():
        raise HTTPException(status_code=404, detail="文件不存在")
    guessed, _ = mimetypes.guess_type(path.name)
    return FileResponse(path, media_type=guessed or "application/octet-stream")


def _store_upload(file: UploadFile, payload: bytes, allowed_video: set[str], allowed_audio: set[str]) -> dict:
    original = file.filename or "upload"
    raw_name = original.replace(" ", "_")
    stem, ext = os.path.splitext(raw_name)
    ext = ext.lower()
    kind = ext.lstrip(".")
    if kind in allowed_video:
        media_type = "video"
    elif kind in allowed_audio:
        media_type = "audio"
    else:
        raise HTTPException(status_code=400, detail=f"不支持的文件格式: {ext or '未知'}")

    clean_name = re.sub(r"[^\w\-_\.]", "", stem) + ext
    if Path("output").exists():
        shutil.rmtree("output")
    os.makedirs("output", exist_ok=True)
    media_file = os.path.join("output", clean_name)
    with open(media_file, "wb") as handle:
        handle.write(payload)

    from core._1_ytdlp import write_input_manifest

    write_input_manifest(media_file, media_type, original_name=original)

    from core.subtitle_input import clear_task_input_state

    clear_task_input_state({})
    state.clear_mode()
    return {"ok": True, "name": clean_name, "type": media_type, "size": len(payload)}


@router.post("/upload")
async def upload(file: UploadFile = File(...)):
    payload = await file.read()
    if not payload:
        raise HTTPException(status_code=400, detail="文件为空")
    allowed_video, allowed_audio = _allowed_formats()
    return _store_upload(file, payload, allowed_video, allowed_audio)


class UrlBody(BaseModel):
    url: str
    resolution: str = "1080"


@router.post("/url")
def download_url(body: UrlBody):
    url = body.url.strip()
    if not url:
        raise HTTPException(status_code=400, detail="链接为空")

    def run() -> dict:
        from core._1_ytdlp import download_video_ytdlp

        if Path("output").exists():
            shutil.rmtree("output")
        download_video_ytdlp(url, resolution=body.resolution)
        state.clear_mode()
        return {"ok": True}

    return run_in_threadpool(run)


@router.delete("")
def clear_media():
    if Path("output").exists():
        shutil.rmtree("output")
    from core.subtitle_input import clear_task_input_state

    clear_task_input_state({})
    state.clear_mode()
    return {"ok": True}


@router.post("/source-srt")
async def upload_source_srt(file: UploadFile = File(...)):
    payload = await file.read()
    if not payload:
        raise HTTPException(status_code=400, detail="文件为空")

    from core.subtitle_input import clear_generated_subtitle_outputs, save_source_srt

    try:
        save_source_srt(payload)
    except ValueError as exc:
        clear_generated_subtitle_outputs()
        SRT_PATH.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    clear_generated_subtitle_outputs()
    SRT_NAME_PATH.parent.mkdir(parents=True, exist_ok=True)
    SRT_NAME_PATH.write_text(file.filename or "source.srt", encoding="utf-8")
    state.clear_mode()
    return {"ok": True, "name": _source_srt_name(), "official": True}


@router.delete("/source-srt")
def clear_source_srt():
    from core.subtitle_input import clear_generated_subtitle_outputs

    clear_generated_subtitle_outputs()
    SRT_PATH.unlink(missing_ok=True)
    SRT_NAME_PATH.unlink(missing_ok=True)
    state.clear_mode()
    return {"ok": True, "official": False}
