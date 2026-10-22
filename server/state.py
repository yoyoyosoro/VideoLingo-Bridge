"""Process-wide state for the local API bridge.

The bridge wraps the existing pipeline; it never re-implements it.
Importing anything under ``core`` pulls torch/whisperx, so all imports are lazy
and warmed up in a background thread at startup.
"""

from __future__ import annotations

import os
import threading
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "output"
HISTORY_DIR = ROOT / "history"

_lock = threading.Lock()
_runners: dict[str, Any] = {}
_modes: dict[str, dict[str, Any]] = {}
_preloaded = threading.Event()


def ensure_cwd() -> None:
    """The pipeline uses relative paths such as ``output/``; run from the repo root."""
    os.chdir(ROOT)


def preload() -> None:
    if _preloaded.is_set():
        return
    ensure_cwd()
    try:
        import core  # noqa: F401
        from core.st_utils import task_runner  # noqa: F401
    except Exception:
        # A missing optional dependency must not stop the API from starting.
        pass
    _preloaded.set()


def start_preload() -> None:
    threading.Thread(target=preload, name="core-preload", daemon=True).start()


def is_warm() -> bool:
    """True once the pipeline finished importing (first run can take a minute)."""
    return _preloaded.is_set()


def runner(kind: str):
    from core.st_utils.task_runner import TaskRunner

    with _lock:
        if kind not in _runners:
            _runners[kind] = TaskRunner()
        return _runners[kind]


def set_mode(kind: str, **mode: Any) -> None:
    with _lock:
        _modes[kind] = mode


def mode(kind: str) -> dict[str, Any]:
    with _lock:
        return dict(_modes.get(kind, {}))


def all_modes() -> dict[str, dict[str, Any]]:
    with _lock:
        return {key: dict(value) for key, value in _modes.items()}


def clear_mode(kind: str | None = None) -> None:
    """Drop cached labels/mode flags; media or SRT changes invalidate them."""
    with _lock:
        if kind is None:
            _modes.clear()
        else:
            _modes.pop(kind, None)
