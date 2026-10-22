"""Config endpoints: read the settings the UI needs, patch a whitelisted subset.

Values live in config.yaml and are read/written through the project's own
helpers, so behaviour matches the Streamlit sidebar exactly. Secrets are never
sent to the browser: the response says whether a key is set and shows a masked
hint, and the UI only ever writes a new value.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/config", tags=["config"])

# Everything the settings drawer can write. Anything not listed is rejected so a
# stray UI field can never reshape config.yaml.
WRITE_KEYS = {
    "display_language",
    # LLM
    "api.protocol",
    "api.key",
    "api.base_url",
    "api.model",
    "api.llm_support_json",
    "api.cc_switch_url",
    "api.cc_switch_model",
    "api.cc_switch_reasoning",
    # subtitles
    "whisper.model",
    "whisper.language",
    "whisper.runtime",
    "whisper.elevenlabs_api_key",
    "target_language",
    "demucs",
    "burn_subtitles",
    # advanced subtitle knobs
    "subtitle.max_length",
    "max_split_length",
    "max_workers",
    "ytb_resolution",
    # dubbing
    "tts_method",
    "sf_fish_tts.api_key",
    "sf_fish_tts.mode",
    "sf_fish_tts.voice",
    "openai_tts.api_key",
    "openai_tts.voice",
    "azure_tts.api_key",
    "azure_tts.voice",
    "fish_tts.api_key",
    "fish_tts.character",
    "sf_cosyvoice2.api_key",
    "edge_tts.voice",
    "gpt_sovits.character",
    "gpt_sovits.refer_mode",
    "f5tts.302_api",
}

# Read-only extras the UI shows but never writes.
READ_ONLY_KEYS = {
    "api.prompt_cache",
    "api.claude_effort",
    "subtitle.target_multiplier",
}

# Values are either returned masked or omitted; the UI shows "set / not set".
SECRET_KEYS = {
    "api.key",
    "whisper.elevenlabs_api_key",
    "sf_fish_tts.api_key",
    "openai_tts.api_key",
    "azure_tts.api_key",
    "fish_tts.api_key",
    "sf_cosyvoice2.api_key",
    "f5tts.302_api",
}

# Placeholder secrets that ship in config.yaml mean "not configured yet".
PLACEHOLDERS = {"YOUR_API_KEY", "YOUR_302_API_KEY", "YOUR_SF_KEY", "your_302_api_key", "your_elevenlabs_api_key"}

READ_KEYS = sorted(WRITE_KEYS | READ_ONLY_KEYS)


def _mask(value: str) -> str:
    if not value:
        return ""
    return value[:6] + "…" + value[-4:] if len(value) > 12 else "•" * len(value)


def _is_set(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip()) and value.strip() not in PLACEHOLDERS


@router.get("")
def read_config():
    from core.utils.config_utils import load_keys

    raw = load_keys(READ_KEYS)

    values: dict[str, Any] = {}
    secrets: dict[str, dict[str, Any]] = {}

    for key in READ_KEYS:
        value = raw.get(key)
        if key in SECRET_KEYS:
            text = "" if value is None else str(value)
            secrets[key] = {"set": _is_set(text), "masked": _mask(text) if _is_set(text) else ""}
        else:
            values[key] = value

    return {
        "values": values,
        "secrets": secrets,
        "writable": sorted(WRITE_KEYS),
        "config_file": "config.yaml",
    }


class PatchBody(BaseModel):
    updates: dict[str, Any]


@router.patch("")
def patch_config(body: PatchBody):
    from core.utils.config_utils import update_key

    unknown = [key for key in body.updates if key not in WRITE_KEYS]
    if unknown:
        raise HTTPException(status_code=400, detail=f"不允许修改: {', '.join(unknown)}")

    for key, value in body.updates.items():
        if isinstance(value, (dict, list)):
            raise HTTPException(status_code=400, detail=f"{key}: 只支持单个值")
        # `update_key` returns False when a parent section is missing.
        if not update_key(key, value, create=True):
            raise HTTPException(status_code=400, detail=f"{key}: 配置里找不到这一段")

    return {"ok": True, "applied": body.updates}
