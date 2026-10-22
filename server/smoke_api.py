"""End-to-end smoke test for the local API bridge.

Run it against a live server:  .venv\\Scripts\\python.exe server\\smoke_api.py
It only exercises cheap paths (upload a silent WAV, parse an SRT) and cleans up
after itself, so it never starts Whisper or dubbing.
"""

from __future__ import annotations

import io
import json
import sys
import wave

import requests

BASE = "http://127.0.0.1:8000"
ok = True


def check(name: str, passed: bool, detail: str = "") -> None:
    global ok
    ok = ok and bool(passed)
    print(("PASS  " if passed else "FAIL  ") + name + (f"  | {detail}" if detail else ""))


def wav_bytes(seconds: float = 0.2, rate: int = 8000) -> bytes:
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(rate)
        handle.writeframes(b"\x00\x00" * int(rate * seconds))
    return buffer.getvalue()


def main() -> int:
    response = requests.get(f"{BASE}/api/health", timeout=180)
    check("health", response.status_code == 200 and response.json()["ok"], response.text[:120])

    response = requests.post(
        f"{BASE}/api/media/upload",
        files={"file": ("smoke.wav", wav_bytes(), "audio/wav")},
        timeout=180,
    )
    check("upload wav", response.status_code == 200, response.text[:160])

    media = requests.get(f"{BASE}/api/media", timeout=60).json()
    check("media detected as audio", media.get("loaded") and media.get("type") == "audio", json.dumps(media, ensure_ascii=False)[:160])
    check("audio_only flag", media.get("audio_only") is True)

    tasks = requests.get(f"{BASE}/api/tasks", timeout=60).json()
    # Audio-only input skips the "merge subtitles into video" step, so it has one
    # label fewer than a video run.
    check("audio-only text steps", len(tasks["text"]["labels"]) == 5, str(len(tasks["text"]["labels"])))
    check("text mode sees audio_only", tasks["text"]["mode"]["audio_only"] is True)

    bad = requests.post(
        f"{BASE}/api/media/source-srt",
        files={"file": ("bad.srt", b"not a subtitle", "text/plain")},
        timeout=60,
    )
    check("invalid SRT rejected", bad.status_code == 400, bad.text[:120])

    srt = (
        "1\n00:00:00,000 --> 00:00:02,000\nHello world\n\n"
        "2\n00:00:02,100 --> 00:00:04,000\nSecond line\n"
    )
    good = requests.post(
        f"{BASE}/api/media/source-srt",
        files={"file": ("official.srt", srt.encode("utf-8"), "text/plain")},
        timeout=120,
    )
    check("valid SRT accepted", good.status_code == 200, good.text[:160])

    tasks = requests.get(f"{BASE}/api/tasks", timeout=60).json()
    check("official mode uses three steps", len(tasks["text"]["labels"]) == 3, json.dumps(tasks["text"]["labels"], ensure_ascii=False)[:160])
    check("official flag set", tasks["text"]["mode"]["official"] is True)

    cleared = requests.delete(f"{BASE}/api/media/source-srt", timeout=60)
    check("SRT cleared", cleared.status_code == 200)

    removed = requests.delete(f"{BASE}/api/media", timeout=60)
    check("media cleared", removed.status_code == 200)

    downloads = requests.get(f"{BASE}/api/downloads", timeout=60).json()
    check("no downloads left", downloads["items"] == [])

    start = requests.post(f"{BASE}/api/tasks/text/start", json={}, timeout=60)
    check("start without media rejected", start.status_code == 409, start.text[:120])

    pause = requests.post(f"{BASE}/api/tasks/text/pause", timeout=60)
    check("pause on idle is a no-op", pause.status_code == 200 and pause.json()["state"] == "idle")

    print("SMOKE OK" if ok else "SMOKE FAILED")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
