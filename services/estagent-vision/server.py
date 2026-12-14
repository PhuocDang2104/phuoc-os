"""Read-only inference for eight known Seoul viewpoints. No user media or API keys."""

import json
import threading
from functools import lru_cache
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, Path as Param, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from inference import Perception, encode, panorama

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    expose_headers=["X-Classes", "X-Inference-Ms", "X-Cache"],
)
engine = Perception()
for camera in range(8):
    panorama(camera)
slot = threading.BoundedSemaphore(1)


@lru_cache(maxsize=160)
def render(camera, yaw, pitch, detail):
    rgb, depth, mask, elapsed = engine.predict(camera, yaw, pitch, detail)
    image, labels = engine.render(rgb, depth, mask)
    return encode(image), json.dumps(labels, separators=(",", ":")), str(elapsed)


@app.get("/vision/health")
def health():
    return {"ready": True, "cameras": 8}


@app.get("/vision/frame/{camera}")
def frame(
    camera: Annotated[int, Param(ge=0, le=7)],
    yaw: Annotated[int, Query(ge=-180, le=180)],
    pitch: Annotated[int, Query(ge=-55, le=55)],
    detail: bool = False,
):
    if not slot.acquire(timeout=0.18):
        return Response(status_code=429, headers={"Retry-After": "1"})
    try:
        hits = render.cache_info().hits
        content, labels, elapsed = render(camera, yaw, pitch, detail)
        cached = render.cache_info().hits > hits
    finally:
        slot.release()
    return Response(content, media_type="image/jpeg", headers={
        "Cache-Control": "public, max-age=600",
        "X-Classes": labels,
        "X-Inference-Ms": elapsed,
        "X-Cache": "hit" if cached else "miss",
    })


app.mount("/vision", StaticFiles(directory=Path("/viewer"), html=True), name="viewer")
