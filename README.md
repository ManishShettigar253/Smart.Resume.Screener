# Smart Resume Screener (RAG-Powered Candidate Evaluation Engine)

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-18-61DAFB.svg?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688.svg?logo=fastapi)
![ChromaDB](https://img.shields.io/badge/ChromaDB-VectorDB-ff6600.svg)
![Python](https://img.shields.io/badge/Python-3.9+-3776AB.svg?logo=python)

An enterprise-grade **Retrieval-Augmented Generation (RAG)** application designed to streamline recruiter workflows. It parses applicant PDF/DOCX resumes, chunks section domains, indexes vector embeddings in ChromaDB, and performs hybrid semantic screening against job description requirements.

---

## 🌟 Key Features

- **Multi-Format Ingestion**: High-precision parsing for PDF and DOCX resumes, extracting contact info, work history, skills, and section chunks.
- **Section-Aware RAG Engine**: Indexes candidate resume chunks in **ChromaDB** with domain-weighted hybrid vector search.
- **Universal Experience Parser**: Accurately calculates candidate YOE across multi-role employment date ranges (`Jul 2024 - Jun 2025` Internship + `Jul 2025 - Present` Full-time).
- **Rule-Based Hard Filters**: Enforces minimum YOE requirements, mandatory technical stack tags, and location preferences.
- **Audit Citations**: Pulls exact text quotes and section origins from applicant resumes to justify candidate scores.
- **Tailored Interview Probes**: Automatically generates 3–5 technical phone-screen questions tailored specifically to test flagged candidate gaps.
- **ChromaDB Collection Inspector**: Built-in vector collection viewer to inspect indexed chunks, candidate IDs, and metadata tags in real-time.
- **Leaderboard CSV Export**: Download complete candidate evaluation reports with 1 click.

---

## 🏗️ System Architecture

```mermaid
sequenceDiagram
    autonumber
    participant UI as React Frontend (Vite)
    participant API as FastAPI Backend
    participant Parser as Section Parser
    participant RAG as RAG Vector Engine
    participant Chroma as ChromaDB Store
    participant Eval as LLM / Heuristic Evaluator

    UI->>API: POST /api/resumes/upload (PDF / DOCX)
    API->>Parser: Parse & Chunk Sections
    Parser-->>API: Extracted Text + Metadata Chunks
    API->>RAG: Index Candidate Resume Chunks
    RAG->>Chroma: Store Embeddings & Metadata

    UI->>API: POST /api/screen (JD Criteria + Hard Filters)
    API->>Eval: Evaluate Candidate Pool
    Eval->>RAG: Hybrid Search Across Resumes
    RAG->>Chroma: Vector Similarity + Section Weighting
    Chroma-->>RAG: Top-K Context Citations
    RAG-->>Eval: Citation Snippets & Section Tags
    Eval-->>API: Match Scores + Citations + Interview Probes
    API-->>UI: Candidate Leaderboard JSON
```

---

## 🚀 Tech Stack

- **Frontend**: React (Vite), Glassmorphism Vanilla CSS, Lucide Icons.
- **Backend API**: Python FastAPI, Async Uvicorn, Pydantic data schemas.
- **Document Extractors**: `pypdf`, `pdfplumber`, `python-docx`.
- **RAG & Vector Database**: `ChromaDB` (Local Persistent Store), Custom Fast Term-Hash Vectorizer, Google Gemini API integration.

---

## 🛠️ Installation & Setup

### 1. Clone Repository
```bash
git clone https://github.com/ManishShettigar253/Smart.Resume.Screener.git
cd Smart.Resume.Screener
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 3. Frontend Setup (React + Vite)
In a new terminal tab:
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

---

## 📖 End-to-End Recruiter Workflow

1. **Step 1: Ingestion & Candidate Pool Setup** — Drag and drop applicant PDF/DOCX resumes to parse and index vector chunks into ChromaDB.
2. **Step 2: Define Job Requirements** — Input Job Title, Job Description text, Min YOE slider, and mandatory tech stack tags.
3. **Step 3: Run Semantic Match & Screening** — RAG engine computes vector similarity scores, section domain weighting, and hard filter checks.
4. **Step 4: Review Leaderboard & Actionable Insights** — Review candidate rankings, inspect audit citations, export CSV reports, and copy tailored technical phone-screen questions.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for details.
