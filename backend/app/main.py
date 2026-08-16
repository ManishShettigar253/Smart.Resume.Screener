import os
from typing import List, Optional
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.models import (
    CandidateMetadata,
    JobDescriptionRequest,
    ScreeningResult
)
from app.services.parser import parse_resume_bytes
from app.services.rag_engine import rag_index
from app.services.evaluator import evaluate_candidate_heuristic, evaluate_candidate_llm

load_dotenv()

app = FastAPI(
    title="Smart Resume Screener API",
    description="Production RAG Engine for candidate resume parsing, vector hybrid retrieval, and AI screening.",
    version="1.0.0"
)

# Enable CORS for frontend web app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory candidate document store (swap with PostgreSQL/Redis in production)
CANDIDATE_STORE: List[CandidateMetadata] = []

@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "service": "Smart Resume Screener Production API",
        "candidates_count": len(CANDIDATE_STORE),
        "has_gemini_key": bool(os.getenv("GEMINI_API_KEY"))
    }

@app.get("/api/resumes", response_model=List[CandidateMetadata])
def get_resumes():
    return CANDIDATE_STORE

@app.post("/api/resumes/upload", response_model=List[CandidateMetadata])
async def upload_resumes(files: List[UploadFile] = File(...)):
    new_candidates = []
    for file in files:
        content = await file.read()
        cand = parse_resume_bytes(file.filename, content)
        
        global CANDIDATE_STORE
        CANDIDATE_STORE = [c for c in CANDIDATE_STORE if c.filename != cand.filename]
        CANDIDATE_STORE.append(cand)
        new_candidates.append(cand)

    rag_index.add_candidate_resumes(CANDIDATE_STORE)
    return new_candidates

@app.delete("/api/resumes")
def clear_all_resumes():
    """Clear all ingested candidate resumes from database and RAG index."""
    global CANDIDATE_STORE
    CANDIDATE_STORE = []
    rag_index.chunks_db = []
    return {"message": "Candidate pool cleared successfully."}

@app.delete("/api/resumes/{candidate_id}")
def delete_resume(candidate_id: str):
    global CANDIDATE_STORE
    CANDIDATE_STORE = [c for c in CANDIDATE_STORE if c.id != candidate_id]
    rag_index.add_candidate_resumes(CANDIDATE_STORE)
    return {"message": "Candidate resume deleted", "id": candidate_id}

@app.post("/api/screen", response_model=List[ScreeningResult])
def screen_candidates(request: JobDescriptionRequest):
    if not CANDIDATE_STORE:
        raise HTTPException(
            status_code=400, 
            detail="No resumes found in the pool. Please upload candidate PDF or DOCX resumes first."
        )

    rag_index.add_candidate_resumes(CANDIDATE_STORE)

    results: List[ScreeningResult] = []
    api_key = request.gemini_api_key or os.getenv("GEMINI_API_KEY")

    for cand in CANDIDATE_STORE:
        if api_key and len(api_key) > 10:
            res = evaluate_candidate_llm(cand, request, api_key)
        else:
            res = evaluate_candidate_heuristic(cand, request)
        results.append(res)

    results.sort(key=lambda x: x.match_score, reverse=True)
    return results

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
