import json
import os
import re
from typing import List, Dict, Any, Optional
from app.models import (
    CandidateMetadata,
    JobDescriptionRequest,
    ScreeningResult,
    Citation,
    InterviewQuestion
)
from app.services.rag_engine import rag_index

def evaluate_candidate_heuristic(
    cand: CandidateMetadata,
    jd_req: JobDescriptionRequest
) -> ScreeningResult:
    """Intelligent heuristic evaluation engine calculating hard filters, skills match, citations, and questions."""
    
    # 1. Hard Filter Checks
    hard_reasons = []
    hard_pass = True

    # Experience filter
    if jd_req.min_yoe > 0 and cand.experience_years < jd_req.min_yoe:
        hard_pass = False
        hard_reasons.append(f"Requires min {jd_req.min_yoe} YOE, but candidate has ~{cand.experience_years:.1f} YOE.")

    # Location filter (if set)
    if jd_req.location and jd_req.location.strip():
        loc_term = jd_req.location.lower().strip()
        if loc_term not in cand.raw_text.lower():
            hard_reasons.append(f"Location preference ({jd_req.location}) not explicitly listed in resume.")

    # 2. Tech Skills Overlap & Gaps
    jd_text_lower = jd_req.jd_text.lower()
    
    # Combined required skills list from explicit fields + JD text
    req_skills_all = set([s.lower().strip() for s in jd_req.required_skills if s.strip()])
    
    # Extract tech terms from JD text automatically if list is small
    common_skills = [
        "python", "javascript", "typescript", "react", "next.js", "node.js", "express",
        "vue", "angular", "java", "spring boot", "c++", "docker", "kubernetes", "aws",
        "azure", "sql", "postgresql", "mongodb", "fastapi", "rag", "llm", "git", "ci/cd"
    ]
    for s in common_skills:
        if re.search(r'\b' + re.escape(s) + r'\b', jd_text_lower):
            req_skills_all.add(s)

    cand_skills_lower = set([s.lower().strip() for s in cand.skills])

    matched_skills = []
    missing_skills = []

    for req_s in req_skills_all:
        if any(req_s in cs or cs in req_s for cs in cand_skills_lower) or re.search(r'\b' + re.escape(req_s) + r'\b', cand.raw_text.lower()):
            matched_skills.append(req_s.capitalize())
        else:
            missing_skills.append(req_s.capitalize())

    # 3. Match Score Calculation (0 - 100)
    skill_match_ratio = (len(matched_skills) / max(len(req_skills_all), 1)) if req_skills_all else 0.8
    yoe_ratio = min(cand.experience_years / max(jd_req.min_yoe, 1.0), 1.5) if jd_req.min_yoe > 0 else 1.0

    raw_score = (skill_match_ratio * 60.0) + (min(yoe_ratio, 1.0) * 30.0) + 10.0
    if not hard_pass:
        raw_score *= 0.65  # Penalty for failing hard filters

    final_score = int(round(min(max(raw_score, 15), 98)))

    # Status Recommendation
    if final_score >= 78 and hard_pass:
        status = "Shortlist"
    elif final_score >= 50:
        status = "Review"
    else:
        status = "Reject"

    # 4. RAG Retrieval for Source Citations
    citations = rag_index.retrieve_relevant_chunks(
        query=jd_req.jd_text,
        candidate_id=cand.id,
        top_k=3
    )

    # 5. Tailored Phone Screen Interview Questions
    interview_questions = []
    
    # Generate questions based on missing skills or flagged gaps
    for idx, missing in enumerate(missing_skills[:3]):
        interview_questions.append(InterviewQuestion(
            question=f"Can you explain your experience or familiar concepts with {missing}, and how you would ramp up on it quickly?",
            focus_area=f"Technical Gap: {missing}",
            rationale=f"Candidate's resume lacks explicit mention of {missing}, which is required for this role.",
            expected_answer=f"Candidate should articulate hands-on experience or fundamental knowledge of {missing} principles, syntax, or architecture."
        ))

    # Add general deep-dive question based on work experience
    if cand.skills:
        top_skill = cand.skills[0]
        interview_questions.append(InterviewQuestion(
            question=f"Describe the most complex project you built using {top_skill}. What architectural trade-offs did you make?",
            focus_area=f"Core Competency: {top_skill}",
            rationale=f"Verify depth of stated expertise in candidate's top skill ({top_skill}).",
            expected_answer="Should provide concrete metrics, trade-offs, scalability considerations, and personal contributions."
        ))
        
    interview_questions.append(InterviewQuestion(
        question=f"Walk me through a challenging bug or production outage in your past role. How did you diagnose and resolve it?",
        focus_area="Problem Solving & Debugging",
        rationale="Assess candidate's analytical thinking, pressure management, and troubleshooting methodology.",
        expected_answer="Structured response using STAR method (Situation, Task, Action, Result) with clear root-cause diagnosis."
    ))

    # Summary synthesis
    summary = f"{cand.name} scored {final_score}% match."
    if matched_skills:
        summary += f" Strong alignment in {', '.join(matched_skills[:3])}."
    if missing_skills:
        summary += f" Key gaps identified in {', '.join(missing_skills[:2])}."

    return ScreeningResult(
        candidate_id=cand.id,
        filename=cand.filename,
        name=cand.name,
        email=cand.email,
        phone=cand.phone,
        match_score=final_score,
        status=status,
        yoe_verified=cand.experience_years,
        skills_matched=matched_skills,
        skills_missing=missing_skills,
        hard_filter_pass=hard_pass,
        hard_filter_reasons=hard_reasons,
        summary=summary,
        citations=citations,
        interview_questions=interview_questions
    )

def evaluate_candidate_llm(
    cand: CandidateMetadata,
    jd_req: JobDescriptionRequest,
    api_key: str
) -> ScreeningResult:
    """Use Gemini API for LLM-powered evaluation if API key is provided."""
    try:
        from google import genai
        client = genai.Client(api_key=api_key)

        prompt = f"""
You are an expert AI Technical Recruiter. Evaluate candidate resume against Job Description.

JOB TITLE: {jd_req.title}
JOB DESCRIPTION:
{jd_req.jd_text}
MIN YOE: {jd_req.min_yoe}
REQUIRED SKILLS: {', '.join(jd_req.required_skills)}

CANDIDATE NAME: {cand.name}
CANDIDATE YOE: {cand.experience_years}
CANDIDATE SKILLS: {', '.join(cand.skills)}
RESUME RAW TEXT:
{cand.raw_text[:2500]}

Return JSON ONLY with this exact schema:
{{
  "match_score": integer (0-100),
  "status": "Shortlist" | "Review" | "Reject",
  "skills_matched": ["skill1", "skill2"],
  "skills_missing": ["skill1"],
  "hard_filter_pass": boolean,
  "hard_filter_reasons": ["reason1"],
  "summary": "2 sentence summary",
  "interview_questions": [
    {{
      "question": "Question text?",
      "focus_area": "Focus Area",
      "rationale": "Why asking this?",
      "expected_answer": "Expected criteria"
    }}
  ]
}}
"""

        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
        )

        resp_text = response.text.strip()
        if resp_text.startswith("```json"):
            resp_text = resp_text[7:]
        if resp_text.endswith("```"):
            resp_text = resp_text[:-3]

        data = json.loads(resp_text)
        
        # Get citations from RAG retriever
        citations = rag_index.retrieve_relevant_chunks(
            query=jd_req.jd_text,
            candidate_id=cand.id,
            top_k=3
        )

        return ScreeningResult(
            candidate_id=cand.id,
            filename=cand.filename,
            name=cand.name,
            email=cand.email,
            phone=cand.phone,
            match_score=data.get("match_score", 70),
            status=data.get("status", "Review"),
            yoe_verified=cand.experience_years,
            skills_matched=data.get("skills_matched", []),
            skills_missing=data.get("skills_missing", []),
            hard_filter_pass=data.get("hard_filter_pass", True),
            hard_filter_reasons=data.get("hard_filter_reasons", []),
            summary=data.get("summary", ""),
            citations=citations,
            interview_questions=[InterviewQuestion(**q) for q in data.get("interview_questions", [])]
        )

    except Exception as e:
        print(f"Gemini API call failed, using heuristic evaluator: {e}")
        return evaluate_candidate_heuristic(cand, jd_req)
