import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import json
import asyncio

from app.core.config import settings
from app.database.session import engine, Base
from app.api.v1.endpoints.api import router as api_router
from app.tasks.scheduler import start_background_tasks, ingest_and_process_news
from app.data_sources.market_provider import market_data_provider

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger(__name__)

# Initialize database tables
Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting MarketPulse AI server...")
    # Run initial seed/ingestion synchronously in background
    try:
        ingest_and_process_news()
    except Exception as e:
        logger.warning(f"Initial news collection deferred: {e}")
    start_background_tasks()
    yield
    logger.info("Shutting down MarketPulse AI server...")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=settings.DESCRIPTION,
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router, prefix="/api")

# WebSocket Connection Manager for live dashboard tickers
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                pass

manager = ConnectionManager()

@app.websocket("/ws/market-pulse")
async def websocket_market_pulse(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Broadcast latest index prices every 10 seconds
            indices = market_data_provider.get_market_indices()
            data = {
                "type": "MARKET_TICKER",
                "timestamp": str(asyncio.get_event_loop().time()),
                "indices": indices
            }
            await websocket.send_text(json.dumps(data))
            await asyncio.sleep(10)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
