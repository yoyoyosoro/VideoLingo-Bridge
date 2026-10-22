"""Config endpoints: read the settings the UI needs, patch a whitelisted subset.

Values live in config.yaml and are read/written through the project's own
helpers, so behaviour matches the Streamlit sidebar exactly.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/config", tags=["config"])

READ_KEYS = [
    "display_language",
    "api.protocol",
    "api.base_url",
    "api.model",
    "api.cc_switch_url",
    "api.cc_switch_model",
    "api.cc_switch_reasoning",
    "api.claude_effort",
    "api.prompt_cache",
    "whisper.model",
    "whisper.language",
    "whisper.runtime",
    "target_language",
    "tts_method",
    "burn_subtitles",
    "demucs",
    "subtitle.max_length",
    "max_split_length",
    "max_workers",
    "ytb_resolution",
]

WRITE_KEYS = {
    "display_language",
    "api.protocol",
    "api.base_url",
    "api.model",
    "api.key",
    "whisper.model",
    "whisper.language",
    "whisper.runtime",
    "target_language",
    "tts_method",
    "burn_subtitles",
    "demucs",
    "subtitle.max_length",
    "max_split_length",
    "max_workers",
    "ytb_resolution",
}


def _mask(value: str) -> str:
    if not value:
        return ""
    return value[:6] + "…" + value[-4:] if len(value) > 12 else "•" * len(value)


@router.get("")
def read_config():
    from core.utils.config_utils import load_key

    values: dict[str, Any] = {}
    for key in READ_KEYS:
        try:
            values[key] = load_key(key)
        except Exception:
            values[key] = None

    try:
        api_key = load_key("api.key")
    except Exception:
        api_key = ""

    return {
        "values": values,
        "api_key_set": bool(api_key),
        "api_key_masked": _mask(str(api_key)),
        "writable": sorted(WRITE_KEYS),
    }


class PatchBody(BaseModel):
    updates: dict[str, Any]


@router.patch("")
def patch_config(body: PatchBody):
    from core.utils.config_utils import update_key

    unknown = [key for key in body.updates if key not in WRITE_KEYS]
    if unknown:
        raise HTTPException(status_code=400, detail=f"不允许修改: {', '.join(unknown)}")

    applied: dict[str, Any] = {}
    for key, value in body.updates.items():
        try:
            update_key(key, value, create=True)
            applied[key] = value
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"{key}: {exc}") from exc
    return {"ok": True, "applied": applied}
