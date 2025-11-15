from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api import data_generator, doc_inspector, code_analyzer, voice_assistant, svg_editor

app = FastAPI(
    title="CogniSuite API",
    description="AI-powered productivity suite backend",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(data_generator.router)
app.include_router(doc_inspector.router)
app.include_router(code_analyzer.router)
app.include_router(voice_assistant.router)
app.include_router(svg_editor.router)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "CogniSuite API"}

@app.get("/")
async def root():
    return {"message": "Welcome to CogniSuite API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)