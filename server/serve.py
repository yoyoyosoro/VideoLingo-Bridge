"""Entry point: python server/serve.py (or `uvicorn server.app:app --port 8000`)."""

from __future__ import annotations

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _utf8_stdio() -> None:
    """The pipeline prints emoji (🎬 …). Under a redirected stdout on Windows the
    default encoding is the ANSI code page (cp936), and printing one of those
    raises UnicodeEncodeError inside a task, killing it. Reconfigure both streams
    so a log line can never fail a job.
    """
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
        except Exception:
            pass


def main() -> None:
    _utf8_stdio()
    os.chdir(ROOT)
    sys.path.insert(0, str(ROOT))
    import uvicorn

    uvicorn.run("server.app:app", host="127.0.0.1", port=8000, log_level="info")


if __name__ == "__main__":
    main()
