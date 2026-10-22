"""Headless screenshot helper driven over the DevTools protocol.

``msedge --screenshot`` only grabs the first paint, so it cannot show scrolled,
hovered or sticky-elevated states. This launches Edge headless with a debugging
port, drives the page (scroll / click / wait), then captures.

Usage:
    python scripts/shot.py <url> <out.png> [--size 1440x900] [--js "expr"]
                                     [--wait 1200] [--full]

``--js`` is evaluated after load (an expression, or ``await``ed if it returns a
promise) and is handy for scrolling:
    --js "document.getElementById('stage-b').scrollIntoView()"
    --js "window.scrollTo(0, 400)"

Requires the ``websockets`` package (already in the project venv).
"""

from __future__ import annotations

import argparse
import asyncio
import base64
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

EDGE_CANDIDATES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
]


def find_browser() -> str:
    override = os.environ.get("VL_BROWSER")
    if override and Path(override).exists():
        return override
    for path in EDGE_CANDIDATES:
        if Path(path).exists():
            return path
    for name in ("msedge", "chrome", "chromium"):
        found = shutil.which(name)
        if found:
            return found
    raise SystemExit("no Edge/Chrome found; set VL_BROWSER")


def _kill_leftovers(profile: str) -> None:
    """Kill every msedge that belongs to this temp profile.

    `taskkill /T` only follows children of the pid we launched, and Edge's launcher
    exits early, so renderers get reparented and survive. Matching on the (unique)
    --user-data-dir path catches them regardless of parentage.
    """
    if os.name != "nt":
        return
    script = (
        "Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | "
        f"Where-Object {{ $_.CommandLine -and $_.CommandLine.Contains('{profile}') }} | "
        "ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"
    )
    subprocess.run(
        ["powershell", "-NoProfile", "-NonInteractive", "-Command", script],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def http_json(url: str, timeout: float = 0.5):
    try:
        with urllib.request.urlopen(url, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None


async def capture(args) -> None:
    import websockets

    port = free_port()
    profile = tempfile.mkdtemp(prefix="vl-shot-")
    browser = find_browser()
    proc = subprocess.Popen(
        [
            browser,
            "--headless=new",
            "--disable-gpu",
            "--hide-scrollbars",
            "--no-first-run",
            "--no-default-browser-check",
            "--mute-audio",
            f"--remote-debugging-port={port}",
            f"--user-data-dir={profile}",
            f"--window-size={args.size[0]},{args.size[1]}",
            args.url,
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        target = None
        deadline = time.time() + 20
        while time.time() < deadline and target is None:
            targets = http_json(f"http://127.0.0.1:{port}/json/list")
            if targets:
                pages = [t for t in targets if t.get("type") == "page" and t.get("webSocketDebuggerUrl")]
                if pages:
                    target = pages[0]
                    break
            await asyncio.sleep(0.15)
        if target is None:
            raise SystemExit("browser did not expose a page target")

        async with websockets.connect(target["webSocketDebuggerUrl"], max_size=64 * 1024 * 1024) as ws:
            counter = 0
            events: list[str] = []

            async def send(method: str, **params):
                nonlocal counter
                counter += 1
                ident = counter
                await ws.send(json.dumps({"id": ident, "method": method, "params": params}))
                while True:
                    message = json.loads(await ws.recv())
                    if message.get("id") == ident:
                        if "error" in message:
                            raise SystemExit(f"{method} failed: {message['error']}")
                        return message.get("result", {})
                    method_name = message.get("method")
                    if method_name == "Runtime.exceptionThrown":
                        detail = message["params"].get("exceptionDetails", {})
                        text = (detail.get("exception") or {}).get("description") or detail.get("text")
                        events.append(f"EXCEPTION {text}")
                    elif method_name == "Runtime.consoleAPICalled":
                        params_ = message["params"]
                        parts = [
                            str(arg.get("value", arg.get("description", "")))
                            for arg in params_.get("args", [])
                        ]
                        events.append(f"console.{params_.get('type')} {' '.join(parts)}")
                    elif method_name == "Log.entryAdded":
                        entry = message["params"]["entry"]
                        events.append(f"log.{entry.get('level')} {entry.get('text')}")

            await send("Page.enable")
            await send("Runtime.enable")
            if args.viewport:
                # Headless windows refuse to go much below ~500px wide, so narrow
                # layouts must be emulated instead of windowed.
                await send(
                    "Emulation.setDeviceMetricsOverride",
                    width=args.viewport[0],
                    height=args.viewport[1],
                    deviceScaleFactor=1,
                    mobile=False,
                )
            await asyncio.sleep(args.wait / 1000)

            if args.hover:
                # Real pointer move, so CSS :hover applies (a synthetic MouseEvent
                # does not trigger the browser's hit test).
                await send(
                    "Input.dispatchMouseEvent",
                    type="mouseMoved",
                    x=args.hover[0],
                    y=args.hover[1],
                )
                await asyncio.sleep(0.35)

            if args.js:
                result = await send(
                    "Runtime.evaluate",
                    expression=args.js,
                    awaitPromise=True,
                    returnByValue=True,
                )
                error = (result.get("result") or {}).get("description")
                if result.get("exceptionDetails"):
                    raise SystemExit(f"--js threw: {result['exceptionDetails'].get('text')} {error or ''}")
                value = (result.get("result") or {}).get("value")
                if value is not None:
                    print(json.dumps(value, ensure_ascii=False) if not isinstance(value, str) else value)
                await asyncio.sleep(args.settle / 1000)

            shot = await send(
                "Page.captureScreenshot",
                format="png",
                captureBeyondViewport=bool(args.full),
            )
            out = Path(args.out)
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(base64.b64decode(shot["data"]))
            if events:
                print("--- browser log ---")
                for line in events[-30:]:
                    print(line[:400])
            print(f"wrote {out} ({out.stat().st_size:,} bytes)")
    finally:
        # Edge spawns a whole process tree; terminating only the parent leaves the
        # renderer/GPU children behind and they pile up (hundreds after a few dozen
        # screenshots), which eventually starves the machine.
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            _kill_leftovers(profile)
        else:
            proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
        shutil.rmtree(profile, ignore_errors=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="screenshot a URL through headless Edge/Chrome")
    parser.add_argument("url")
    parser.add_argument("out")
    parser.add_argument("--size", default="1440x900", help="viewport WxH")
    parser.add_argument("--js", default="", help="expression to run before capture")
    parser.add_argument("--wait", type=int, default=1200, help="ms to wait after load")
    parser.add_argument("--settle", type=int, default=600, help="ms to wait after --js")
    parser.add_argument("--full", action="store_true", help="capture the whole page, not just the viewport")
    parser.add_argument("--viewport", default="", help="emulate this viewport WxH (for narrow widths)")
    parser.add_argument("--hover", default="", help="move the mouse to x,y before capturing (applies :hover)")
    args = parser.parse_args()
    try:
        width, height = (int(part) for part in args.size.lower().split("x"))
        if args.viewport:
            vw, vh = (int(part) for part in args.viewport.lower().split("x"))
        else:
            vw = vh = None
        if args.hover:
            hx, hy = (int(part) for part in args.hover.lower().split(","))
        else:
            hx = hy = None
    except ValueError:
        raise SystemExit("sizes must look like 1440x900, --hover like 640,320")
    args.size = (width, height)
    args.viewport = (vw, vh) if vw else None
    args.hover = (hx, hy) if hx is not None else None
    asyncio.run(capture(args))
    return 0


if __name__ == "__main__":
    sys.exit(main())
