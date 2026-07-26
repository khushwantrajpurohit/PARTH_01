from fastapi import FastAPI
from app.config import settings
from app.middleware import setup_cors
from app.routers import (
    auth, onboarding, diagnostic, dashboard, roadmap, quiz, progress,
    mentor, revision, pyq, study, ai_lab, gate_test,
    settings as settings_router,
    rag,
)

app = FastAPI(
    title=settings.APP_NAME,
    version="2.0.0",
    description="Parth Backend - Dual-Orchestrator Architecture",
)

setup_cors(app)

# Include routers
app.include_router(auth.router, prefix=settings.API_PREFIX)
app.include_router(onboarding.router, prefix=settings.API_PREFIX)
app.include_router(diagnostic.router, prefix=settings.API_PREFIX)
app.include_router(dashboard.router, prefix=settings.API_PREFIX)
app.include_router(roadmap.router, prefix=settings.API_PREFIX)
app.include_router(quiz.router, prefix=settings.API_PREFIX)
app.include_router(progress.router, prefix=settings.API_PREFIX)
app.include_router(mentor.router, prefix=settings.API_PREFIX)
app.include_router(revision.router, prefix=settings.API_PREFIX)
app.include_router(pyq.router, prefix=settings.API_PREFIX)
app.include_router(study.router, prefix=settings.API_PREFIX)
app.include_router(settings_router.router, prefix=settings.API_PREFIX)
app.include_router(ai_lab.router, prefix=settings.API_PREFIX)
app.include_router(gate_test.router, prefix=settings.API_PREFIX)
app.include_router(rag.router, prefix=settings.API_PREFIX)


@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "2.0.0", "service": "Parth"}


@app.get("/")
async def root():
    return {
        "message": "Welcome to Parth API",
        "docs": "/docs",
        "version": "2.0.0",
    }
