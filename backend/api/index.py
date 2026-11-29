
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.endpoints.api import router as api_router

app = FastAPI(
    title="MarketPulse AI",
    version="1.0.0",
    description="Transformer-Based Financial Intelligence Platform"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://market-pulse-ai-alpha.vercel.app",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")
