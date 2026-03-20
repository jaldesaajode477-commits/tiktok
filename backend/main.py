"""
SocialAI - AI Sales & DM Automation Platform
Main application entry point
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, FileResponse, HTMLResponse
import os

from database import init_db
from routers import auth, campaigns, contacts, messages, analytics, templates, accounts

# Initialize database
init_db()

# Create FastAPI app
app = FastAPI(
    title="SocialAI - AI Sales & DM Automation",
    description="AI-powered sales and direct messaging automation for TikTok and Instagram",
    version="1.0.0",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers FIRST - these will take precedence
app.include_router(auth.router)
app.include_router(campaigns.router)
app.include_router(contacts.router)
app.include_router(messages.router)
app.include_router(analytics.router)
app.include_router(templates.router)
app.include_router(accounts.router)

# Frontend path
frontend_path = os.path.join(os.path.dirname(__file__), "frontend")


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.get("/")
async def root():
    """Root endpoint - serve frontend index"""
    index_path = os.path.join(frontend_path, "index.html")
    if os.path.exists(index_path):
        with open(index_path, 'r') as f:
            return HTMLResponse(content=f.read())
    return {"message": "SocialAI API", "docs": "/docs"}


@app.get("/{full_path:path}")
async def serve_any(full_path: str):
    """Serve frontend or static files"""
    # Skip API routes
    if full_path.startswith("api/"):
        return JSONResponse({"error": "Not found"}, status_code=404)
    
    # Check for static files first
    static_path = os.path.join(frontend_path, full_path)
    if os.path.exists(static_path) and os.path.isfile(static_path):
        return FileResponse(static_path)
    
    # Otherwise serve index.html for SPA routing
    index_path = os.path.join(frontend_path, "index.html")
    if os.path.exists(index_path):
        with open(index_path, 'r') as f:
            return HTMLResponse(content=f.read())
    return JSONResponse({"error": "App not found"}, status_code=404)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
