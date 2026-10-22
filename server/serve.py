"""Entry point: python server/serve.py (or `uvicorn server.app:app --port 8000`)."""

from __future__ import annotations

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    os.chdir(ROOT)
    sys.path.insert(0, str(ROOT))
    import uvicorn

    uvicorn.run("server.app:app", host="127.0.0.1", port=8000, log_level="info")


if __name__ == "__main__":
    main()
