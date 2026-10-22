"""Thin service layer: task state, labels and mode detection.

Nothing here re-implements pipeline logic; it only asks `core` what it already
knows (official SRT present, audio-only input, step labels) and reports the
current TaskRunner state.
"""

from __future__ import annotations

from typing import Any

from . import state

_STEP_STATE = {
    "running": "now",
    "paused": "paused",
    "error": "failed",
    "stopped": "paused",
    "completed": "done",
}


def media_info() -> dict[str, Any]:
    from core._1_ytdlp import find_media_file, is_audio_only_input

    try:
        media_file, media_type = find_media_file()
    except ValueError:
        return {"loaded": False, "type": "none", "audio_only": False}
    except Exception:
        return {"loaded": False, "type": "none", "audio_only": False}

    try:
        audio_only = is_audio_only_input()
    except Exception:
        audio_only = media_type == "audio"

    return {
        "loaded": True,
        "type": media_type,
        "path": media_file,
        "name": media_file.replace("\\", "/").rsplit("/", 1)[-1],
        "audio_only": audio_only,
    }


def official_mode() -> bool:
    from core.subtitle_input import has_official_source

    try:
        return bool(has_official_source())
    except Exception:
        return False


def ensure_labels(kind: str) -> list[str]:
    """Populate the step labels before the first run so the UI can render them."""
    cached = state.mode(kind).get("labels")
    if cached:
        return list(cached)

    from . import steps

    if kind == "text":
        built, official = steps.text_steps("")
        labels = [label for label, _ in built]
        audio_only = False
    else:
        built = steps.audio_steps()
        labels = [label for label, _ in built]
        official = False
        audio_only = False

    # Audio-only input changes the text pipeline copy ("no video" wording) and
    # disables dubbing, so mirror what the Streamlit UI reads.
    try:
        from core._1_ytdlp import is_audio_only_input

        audio_only = bool(is_audio_only_input())
    except Exception:
        audio_only = False

    state.set_mode(kind, labels=labels, official=official, audio_only=audio_only)
    return labels


def skipped_steps(kind: str) -> set[int]:
    """Steps that run but do nothing for the current settings.

    Burning subtitles into the video is step 5 (index 4); with burn-in off the
    Streamlit UI shows it as skipped instead of waiting, and the API mirrors it.
    """
    if kind != "text":
        return set()
    mode = state.mode(kind)
    if mode.get("official") or mode.get("audio_only"):
        return set()
    try:
        from core.utils.config_utils import load_key

        if load_key("burn_subtitles"):
            return set()
    except Exception:
        return set()
    return {4}


def status(kind: str) -> dict[str, Any]:
    runner = state.runner(kind)
    labels = ensure_labels(kind)
    mode = state.mode(kind)
    total = runner.total_steps or len(labels)
    skipped = skipped_steps(kind)

    step_views = []
    for index, label in enumerate(labels):
        if index in skipped:
            step_state = "skipped"
        elif runner.state == "completed" and index <= runner.current_step:
            step_state = "done"
        elif index < runner.current_step:
            step_state = "done"
        elif index == runner.current_step:
            step_state = _STEP_STATE.get(runner.state, "now")
        else:
            step_state = "wait"
        step_views.append({"label": label, "state": step_state})

    return {
        "kind": kind,
        "state": runner.state,
        "active": runner.is_active,
        "finished": runner.is_done,
        "current_step": runner.current_step,
        "total_steps": total,
        "current_label": runner.current_label,
        "error_msg": runner.error_msg,
        "progress": int(round(runner.progress * 100)),
        "labels": labels,
        "steps": step_views,
        "mode": {
            "official": bool(mode.get("official")),
            "audio_only": bool(mode.get("audio_only")),
        },
    }


def start(kind: str, style: str) -> dict[str, Any]:
    from . import steps

    runner = state.runner(kind)
    if runner.is_active:
        raise RuntimeError("任务已经在运行")

    info = media_info()
    if not info["loaded"]:
        raise RuntimeError("还没有载入媒体文件")

    if kind == "text":
        built, official = steps.text_steps(style)
    else:
        built, official = steps.audio_steps(), False

    labels = [label for label, _ in built]
    state.set_mode(
        kind,
        labels=labels,
        official=official,
        audio_only=bool(info.get("audio_only")),
    )
    runner.start(built)
    return status(kind)


def action(kind: str, name: str) -> dict[str, Any]:
    runner = state.runner(kind)
    if name == "pause":
        runner.pause()
    elif name == "resume":
        runner.resume()
    elif name == "stop":
        runner.stop()
    elif name == "reset":
        runner.reset()
    else:
        raise RuntimeError(f"未知操作: {name}")
    return status(kind)


def snapshot() -> dict[str, Any]:
    return {kind: status(kind) for kind in ("text", "audio")}
