from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import uvicorn
import os

from app.domain.interfaces import ScreenConfig, SelectionResult
from app.data_providers.mock_provider import MockDataProvider
# In production, swap with AkshareDataProvider
from app.engine.screener import RuleEngine
from app.exporters.file_exporter import CsvExporter

app = FastAPI(title="A-Share Screener")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Services (Singleton-ish for demo)
data_provider = MockDataProvider()
engine = RuleEngine(data_provider)
exporter = CsvExporter()

class RunResponse(BaseModel):
    status: str
    message: str
    filepath: str
    results: List[SelectionResult]

@app.post("/api/run", response_model=RunResponse)
async def run_screener(config: ScreenConfig):
    try:
        results = engine.run(config)
        filepath = ""
        if results:
            filepath = exporter.export(results)
            
        return RunResponse(
            status="success",
            message=f"Found {len(results)} stocks.",
            filepath=filepath,
            results=results
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Mount Static Files (Frontend)
# Ensure the directory exists
if not os.path.exists("static"):
    os.makedirs("static")

app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
