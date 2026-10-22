"""Local API bridge between the new React UI and the existing pipeline.

The bridge adds no product behaviour: every endpoint either reads existing state
(output/, history/, config.yaml) or calls an existing core function unchanged.
"""

from __future__ import annotations

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import api_config, api_files, api_media, api_tasks, state

ALLOWED_ORIGINS = [
    "http://127.0.0.1:5180",
    "http://localhost:5180",
]


@asynccontextmanager
async def lifespan(_: FastAPI):
    state.ensure_cwd()
    state.start_preload()
    yield


app = FastAPI(title="VideoLingo Bridge API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for module in (api_config, api_media, api_tasks, api_files):
    app.include_router(module.router)


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "warm": state.is_warm(),
        "root": str(state.ROOT),
        "cwd": os.getcwd(),
        "python": os.sys.version.split()[0],
    }
