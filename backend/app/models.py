from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class CandidateChunk(BaseModel):
    chunk_id: str
    section: str
    content: str
    page_num: Optional[int] = 1

class CandidateMetadata(BaseModel):
    id: str
    filename: str
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    skills: List[str] = []
    experience_years: float = 0.0
    summary: Optional[str] = ""
    raw_text: str = ""
    chunks: List[CandidateChunk] = []

class HardFilterCriteria(BaseModel):
    min_yoe: float = 0.0
    required_skills: List[str] = []
    location: Optional[str] = ""

class JobDescriptionRequest(BaseModel):
    title: str = "Software Developer"
    jd_text: str
    min_yoe: float = 0.0
    required_skills: List[str] = []
    location: Optional[str] = ""
    gemini_api_key: Optional[str] = None

class Citation(BaseModel):
    quote: str
    section: str

class InterviewQuestion(BaseModel):
    question: str
    focus_area: str
    rationale: str
    expected_answer: str

class ScreeningResult(BaseModel):
    candidate_id: str
    filename: str
    name: str
    email: Optional[str] = "N/A"
    phone: Optional[str] = "N/A"
    match_score: int = Field(..., ge=0, le=100)
    status: str = Field(..., description="Shortlist | Review | Reject")
    yoe_verified: float = 0.0
    skills_matched: List[str] = []
    skills_missing: List[str] = []
    hard_filter_pass: bool = True
    hard_filter_reasons: List[str] = []
    summary: str = ""
    citations: List[Citation] = []
    interview_questions: List[InterviewQuestion] = []
