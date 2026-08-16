import re
import uuid
import io
from typing import List, Dict, Any, Tuple
from app.models import CandidateMetadata, CandidateChunk

MONTH_NAMES = {
    'jan': 1, 'january': 1,
    'feb': 2, 'february': 2,
    'mar': 3, 'march': 3,
    'apr': 4, 'april': 4,
    'may': 5,
    'jun': 6, 'june': 6,
    'jul': 7, 'july': 7,
    'aug': 8, 'august': 8,
    'sep': 9, 'september': 9, 'sept': 9,
    'oct': 10, 'october': 10,
    'nov': 11, 'november': 11,
    'dec': 12, 'december': 12,
    'spring': 3, 'summer': 6, 'fall': 9, 'autumn': 9, 'winter': 12
}

def parse_month(val: str) -> int:
    val = val.lower().strip('. ')
    if val.isdigit():
        v = int(val)
        return max(1, min(12, v))
    for k, v in MONTH_NAMES.items():
        if val.startswith(k) or k.startswith(val):
            return v
    return 1

def parse_year(val: str) -> int:
    v = int(val)
    if v < 100:
        return 2000 + v if v <= 30 else 1900 + v
    return v

def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        import pypdf
        reader = pypdf.PdfReader(io.BytesIO(file_bytes))
        extracted = []
        for page in reader.pages:
            txt = page.extract_text()
            if txt:
                extracted.append(txt)
        return "\n\n".join(extracted)
    except Exception as e:
        try:
            import pdfplumber
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                extracted = [page.extract_text() or "" for page in pdf.pages]
                return "\n\n".join(extracted)
        except Exception as ex:
            print(f"Error parsing PDF: {ex}")
            return ""

def extract_text_from_docx(file_bytes: bytes) -> str:
    try:
        import docx
        doc = docx.Document(io.BytesIO(file_bytes))
        fullText = [para.text for para in doc.paragraphs if para.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                fullText.append(" | ".join([cell.text.strip() for cell in row.cells if cell.text.strip()]))
        return "\n".join(fullText)
    except Exception as e:
        print(f"Error parsing DOCX: {e}")
        return ""

def parse_contact_info(text: str) -> Tuple[str, str, str]:
    """Extract Name, Email, Phone from raw resume text."""
    email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', text)
    email = email_match.group(0) if email_match else ""

    phone_match = re.search(r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    phone = phone_match.group(0) if phone_match else ""

    lines = [line.strip() for line in text.split('\n') if line.strip()]
    name = "Candidate"
    for line in lines[:5]:
        if len(line) < 40 and not re.search(r'@|http|resume|curriculum|cv|phone|\d{5,}', line, re.IGNORECASE):
            clean = line.split('|')[0].split(',')[0].strip()
            if clean and len(clean) > 2:
                name = clean
                break
            
    return name, email, phone

def merge_overlapping_intervals(intervals: List[Tuple[int, int]]) -> int:
    """Merge overlapping month intervals [start_m, end_m] to compute non-double-counted experience."""
    if not intervals:
        return 0
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for current in intervals[1:]:
        prev_start, prev_end = merged[-1]
        curr_start, curr_end = current
        if curr_start <= prev_end + 1:
            merged[-1] = (prev_start, max(prev_end, curr_end))
        else:
            merged.append(current)
    return sum(end - start + 1 for start, end in merged)

def extract_experience_years(text: str) -> float:
    """Universal Multi-Format Experience Parser supporting Month-Year, ISO, Numeric MM/YY, Seasons, and Year ranges."""
    
    # 1. Isolate Work Experience section
    work_section = text
    exp_header = re.search(r'\b(experience|work experience|employment|history|work history)\b', text, re.IGNORECASE)
    
    if exp_header:
        start_idx = exp_header.start()
        next_sec = re.search(r'\b(projects|education|certifications|achievements|skills)\b', text[start_idx+15:], re.IGNORECASE)
        end_idx = start_idx + 15 + next_sec.start() if next_sec else len(text)
        work_section = text[start_idx:end_idx]

    CURRENT_YEAR = 2026
    CURRENT_MONTH = 8
    CURRENT_TOTAL = CURRENT_YEAR * 12 + CURRENT_MONTH

    month_intervals: List[Tuple[int, int]] = []

    M_PAT = r'(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sept?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|Spring|Summer|Fall|Autumn|Winter|\d{1,2})'

    # Pattern A: ISO YYYY-MM to YYYY-MM / Present (e.g. 2024-07 to 2025-06, 2025-07 to Present)
    iso_pattern = r'\b(20\d\d)[-\/](\d{1,2})\s*[-–—to\s]+\s*(present|current|now|ongoing|(?:20\d\d)[-\/]\d{1,2})\b'
    for match in re.finditer(iso_pattern, work_section, re.IGNORECASE):
        y1_str, m1_str, end_str = match.groups()
        try:
            start_m = parse_month(m1_str)
            start_y = parse_year(y1_str)
            if end_str.lower().strip() in ['present', 'current', 'now', 'ongoing']:
                end_m, end_y = CURRENT_MONTH, CURRENT_YEAR
            else:
                m2_match = re.search(r'(20\d\d)[-\/](\d{1,2})', end_str)
                if m2_match:
                    end_y = parse_year(m2_match.group(1))
                    end_m = parse_month(m2_match.group(2))
                else:
                    continue
            s_tot = start_y * 12 + start_m
            e_tot = end_y * 12 + end_m
            if e_tot >= s_tot and 24000 <= s_tot <= 24400:
                month_intervals.append((s_tot, e_tot))
        except Exception:
            pass

    # Pattern B: Month YYYY/YY to Month YYYY/YY or Present (e.g. Jul 2024 - Jun 2025, 07/24 - 06/25, Jul. 2024 to Present)
    m_y_pattern = r'\b(' + M_PAT + r')[\.\s,\/]+(\d{2,4})\s*[-–—to\s]+\s*(present|current|now|ongoing|' + M_PAT + r'[\.\s,\/]+\d{2,4})\b'
    for match in re.finditer(m_y_pattern, work_section, re.IGNORECASE):
        m1_str, y1_str, end_str = match.groups()
        try:
            start_m = parse_month(m1_str)
            start_y = parse_year(y1_str)
            if end_str.lower().strip() in ['present', 'current', 'now', 'ongoing']:
                end_m, end_y = CURRENT_MONTH, CURRENT_YEAR
            else:
                m2_match = re.search(r'(' + M_PAT + r')[\.\s,\/]+(\d{2,4})', end_str, re.IGNORECASE)
                if m2_match:
                    end_m = parse_month(m2_match.group(1))
                    end_y = parse_year(m2_match.group(2))
                else:
                    continue
            s_tot = start_y * 12 + start_m
            e_tot = end_y * 12 + end_m
            if e_tot >= s_tot and 24000 <= s_tot <= 24400:
                month_intervals.append((s_tot, e_tot))
        except Exception:
            pass

    # Pattern C: Fallback Year to Year or Year to Present (e.g. 2024 - 2026, 2024 - Present)
    if not month_intervals:
        year_pattern = r'\b(20\d\d)\s*[-–—to\s]+\s*(present|current|now|ongoing|20\d\d)\b'
        for match in re.finditer(year_pattern, work_section, re.IGNORECASE):
            y1_str, y2_str = match.groups()
            try:
                start_y = int(y1_str)
                end_y = CURRENT_YEAR if y2_str.lower() in ['present', 'current', 'now', 'ongoing'] else int(y2_str)
                if end_y >= start_y:
                    month_intervals.append((start_y * 12 + 1, end_y * 12 + 12))
            except Exception:
                pass

    if month_intervals:
        total_months = merge_overlapping_intervals(month_intervals)
        years = round(total_months / 12.0, 1)
        return max(0.5, min(years, 35.0))

    # Pattern D: Explicit text mentions ("3+ years of experience", "5 yrs exp")
    yoe_match = re.search(r'(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:exp|experience)?', text, re.IGNORECASE)
    if yoe_match:
        try:
            val = float(yoe_match.group(1))
            if 0.5 <= val <= 35:
                return val
        except ValueError:
            pass

    return 2.0

def extract_skills_list(text: str) -> List[str]:
    """Extract list of technical skills based on regex matching common tech terms."""
    common_tech = [
        "python", "javascript", "typescript", "react", "next.js", "node.js", "express",
        "vue", "angular", "html", "css", "tailwaind", "java", "spring boot", "c++", "c#",
        ".net", "go", "golang", "rust", "sql", "postgresql", "mysql", "mongodb", "redis",
        "docker", "kubernetes", "aws", "azure", "gcp", "ci/cd", "git", "github", "gitlab",
        "rest api", "graphql", "fastapi", "flask", "django", "rag", "langchain", "llamaindex",
        "llm", "openai", "gemini", "pytorch", "tensorflow", "scikit-learn", "nlp", "vector db",
        "chromadb", "qdrant", "faiss", "spark", "kafka", "pandas", "numpy", "jira", "agile"
    ]
    
    found = set()
    text_lower = text.lower()
    for skill in common_tech:
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_lower):
            found.add(skill.capitalize() if len(skill) <= 4 else skill.title())
            
    return sorted(list(found))

def chunk_resume(text: str) -> List[CandidateChunk]:
    """Chunk resume text into section-aware chunks."""
    section_patterns = {
        "Work Experience": r'\b(experience|work experience|employment|history|work history)\b',
        "Skills": r'\b(skills|technical skills|core competencies|technologies)\b',
        "Projects": r'\b(projects|key projects|portfolio)\b',
        "Education": r'\b(education|academic background|qualifications|degrees)\b',
        "Certifications": r'\b(certifications|courses|training)\b',
        "Summary": r'\b(summary|objective|profile|about me)\b'
    }

    lines = text.split('\n')
    chunks: List[CandidateChunk] = []
    current_section = "General / Summary"
    current_content = []

    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue
            
        matched_sec = None
        for sec_name, pattern in section_patterns.items():
            if re.search(pattern, stripped, re.IGNORECASE) and len(stripped) < 40:
                matched_sec = sec_name
                break
                
        if matched_sec:
            if current_content:
                content_str = "\n".join(current_content).strip()
                if len(content_str) > 20:
                    chunks.append(CandidateChunk(
                        chunk_id=str(uuid.uuid4())[:8],
                        section=current_section,
                        content=content_str
                    ))
            current_section = matched_sec
            current_content = [stripped]
        else:
            current_content.append(stripped)

    if current_content:
        content_str = "\n".join(current_content).strip()
        if len(content_str) > 20:
            chunks.append(CandidateChunk(
                chunk_id=str(uuid.uuid4())[:8],
                section=current_section,
                content=content_str
            ))

    if not chunks:
        words = text.split()
        chunk_size = 150
        for i in range(0, len(words), chunk_size):
            chunk_words = words[i:i+chunk_size]
            chunks.append(CandidateChunk(
                chunk_id=str(uuid.uuid4())[:8],
                section="General Text",
                content=" ".join(chunk_words)
            ))

    return chunks

def parse_resume_bytes(filename: str, file_bytes: bytes) -> CandidateMetadata:
    """Full parsing workflow from file bytes to CandidateMetadata."""
    if filename.lower().endswith('.pdf'):
        raw_text = extract_text_from_pdf(file_bytes)
    elif filename.lower().endswith(('.docx', '.doc')):
        raw_text = extract_text_from_docx(file_bytes)
    else:
        raw_text = file_bytes.decode('utf-8', errors='ignore')

    if not raw_text.strip():
        raw_text = f"Sample text content for resume {filename}"

    name, email, phone = parse_contact_info(raw_text)
    if name == "Candidate" or not name:
        base_name = filename.rsplit('.', 1)[0].replace('_', ' ').replace('-', ' ').title()
        name = base_name

    exp_years = extract_experience_years(raw_text)
    skills = extract_skills_list(raw_text)
    chunks = chunk_resume(raw_text)

    summary = ""
    for c in chunks:
        if c.section in ["Summary", "General / Summary"]:
            summary = c.content[:250] + "..." if len(c.content) > 250 else c.content
            break
    if not summary and chunks:
        summary = chunks[0].content[:250] + "..."

    cid = str(uuid.uuid4())[:12]
    return CandidateMetadata(
        id=cid,
        filename=filename,
        name=name,
        email=email or f"{name.lower().replace(' ', '.')}@example.com",
        phone=phone or "+1 (555) 019-2834",
        skills=skills,
        experience_years=exp_years,
        summary=summary,
        raw_text=raw_text,
        chunks=chunks
    )
