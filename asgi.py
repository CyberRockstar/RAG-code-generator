"""ASGI entrypoint: Flask RAG UI + FastAPI Health check on one port."""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.wsgi import WSGIMiddleware

# Flask app is created at import time in web.py
from web import app as flask_app

root = FastAPI(
    title="RAG Model Server",
    description="Flask UI + FastAPI Server",
    version="1.0.0",
)

root.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@root.get("/api/health")
def api_health():
    """Lightweight JSON health check for the React frontend."""
    from RAG_groq import resolve_model
    return {
        "status": "ok",
        "service": "rag-model-server",
        "model": resolve_model(),
    }


@root.get("/api")
def api_index():
    return {
        "ui": "/",
        "code_generator": "/code",
    }


root.mount("/", WSGIMiddleware(flask_app))

# uvicorn: uvicorn asgi:root --host 0.0.0.0 --port 7860

