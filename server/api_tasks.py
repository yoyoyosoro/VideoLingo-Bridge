"""Task endpoints: status, start, control and an SSE progress stream."""

from __future__ import annotations

import asyncio
import json

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from . import tasks_service

router = APIRouter(prefix="/api/tasks", tags=["tasks"])

KINDS = ("text", "audio")


def _check_kind(kind: str) -> None:
    if kind not in KINDS:
        raise HTTPException(status_code=404, detail=f"未知任务类型: {kind}")


class StartBody(BaseModel):
    style: str = ""


@router.get("")
def list_tasks():
    return tasks_service.snapshot()


@router.get("/stream")
async def stream():
    async def events():
        previous = ""
        while True:
            payload = json.dumps(tasks_service.snapshot(), ensure_ascii=False)
            if payload != previous:
                previous = payload
                yield f"event: tasks\ndata: {payload}\n\n"
            else:
                yield ": keep-alive\n\n"
            await asyncio.sleep(1)

    return StreamingResponse(
        events(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.get("/{kind}/status")
def task_status(kind: str):
    _check_kind(kind)
    return tasks_service.status(kind)


@router.post("/{kind}/start")
def task_start(kind: str, body: StartBody | None = None):
    _check_kind(kind)
    try:
        return tasks_service.start(kind, (body.style if body else "") or "")
    except RuntimeError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.post("/{kind}/{action_name}")
def task_action(kind: str, action_name: str):
    _check_kind(kind)
    try:
        return tasks_service.action(kind, action_name)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
