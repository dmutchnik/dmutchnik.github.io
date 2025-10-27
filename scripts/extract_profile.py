#!/usr/bin/env python3
import json
import os
import re
from pathlib import Path

try:
    from PyPDF2 import PdfReader
except Exception as e:
    print("[extract] Missing dependency PyPDF2. Install with: pip install PyPDF2")
    raise

ROOT = Path(__file__).resolve().parents[1]
PROFILE_PDF = ROOT / "Mutchnik_Drew" / "Profile.pdf"
RESUME_PDF = ROOT / "Mutchnik_Drew" / "Resume.pdf"
OUTPUT_JSON = ROOT / "data" / "profile.json"


def read_pdf_text(path: Path, max_pages: int | None = None) -> str:
    if not path.exists():
        return ""
    reader = PdfReader(str(path))
    pages = reader.pages
    text_parts = []
    for i, page in enumerate(pages):
        if max_pages is not None and i >= max_pages:
            break
        try:
            text_parts.append(page.extract_text() or "")
        except Exception:
            continue
    return "\n".join(text_parts)


def collapse_whitespace(s: str) -> str:
    return re.sub(r"\s+", " ", s or "").strip()


def parse_name_and_headline(text: str) -> tuple[str | None, str | None]:
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    name = None
    headline = None
    if lines:
        # Heuristic: first line is name
        candidate = lines[0]
        if 2 <= len(candidate.split()) <= 5 and len(candidate) <= 60:
            name = candidate
        # headline within next few lines, skip common section headers
        for l in lines[1:10]:
            if re.match(r"^(about|contact|experience|education)$", l, re.I):
                continue
            if 5 <= len(l) <= 120:
                headline = l
                break
    return name, headline


def parse_about(text: str) -> str | None:
    # Find 'About' section and take following paragraph
    m = re.search(r"\bAbout\b\s*(.*?)(?:\n\s*\n|\n\s*(Experience|Education)\b)", text, flags=re.I | re.S)
    if m:
        about = m.group(1)
        return collapse_whitespace(about)
    # Fallback: first paragraph after name/headline
    paras = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    if len(paras) >= 2:
        return collapse_whitespace(paras[1])
    return None


def parse_skills(text: str) -> list[str]:
    # Look for a 'Skills' line or section
    m = re.search(r"\bSkills\b\s*[:\-]?\s*(.+)", text, flags=re.I)
    if m:
        line = m.group(1)
        parts = re.split(r"[,•|]\s*", line)
        skills = [collapse_whitespace(p) for p in parts if p.strip()]
        return skills[:40]
    # Fallback: keywords often present
    keywords = [
        "JavaScript", "TypeScript", "React", "Node", "Python", "SQL", "AWS", "GCP", "Docker",
        "CI/CD", "APIs", "Data", "Visualization", "Machine Learning", "Git", "HTML", "CSS"
    ]
    found = []
    for k in keywords:
        if re.search(rf"\b{k}\b", text, re.I):
            found.append(k)
    return found


def parse_experience(text: str) -> list[dict]:
    # Very light heuristic to capture roles with companies and dates
    exp = []
    # Split by Experience header if present
    m = re.search(r"\bExperience\b(.+)", text, flags=re.I | re.S)
    body = m.group(1) if m else text
    # Find blocks like: Role at Company (Dates) followed by bullets/summary
    for block in re.split(r"\n\s*\n", body):
        lines = [l.strip() for l in block.splitlines() if l.strip()]
        if not lines:
            continue
        head = lines[0]
        # Try patterns
        role = company = None
        dates = None
        # e.g., Software Engineer — Company
        m1 = re.match(r"^(.+?)\s+[–\-—]\s+(.+)$", head)
        if m1:
            role, company = m1.group(1), m1.group(2)
        # e.g., Company — Role
        m2 = re.match(r"^(.+?)\s+[–\-—]\s+(.+)$", head)
        if not (role and company) and m2:
            company, role = m2.group(1), m2.group(2)
        # Dates on next line
        if len(lines) >= 2 and re.search(r"\b\d{4}\b", lines[1]):
            dates = lines[1]
        summary = None
        if len(lines) >= 3:
            summary = collapse_whitespace(" ".join(lines[2:]))
        if role and company:
            # Normalize dates
            start = end = ""
            if dates:
                mm = re.findall(r"(\w+\s+\d{4}|\d{4})", dates)
                if mm:
                    if len(mm) >= 1:
                        start = mm[0]
                    if len(mm) >= 2:
                        end = mm[1]
            exp.append({
                "company": company,
                "role": role,
                "start": start,
                "end": end,
                "summary": summary or ""
            })
        if len(exp) >= 8:
            break
    return exp


def build_profile():
    profile_text = read_pdf_text(PROFILE_PDF, max_pages=5)
    resume_text = read_pdf_text(RESUME_PDF, max_pages=5)

    combined = "\n\n".join([t for t in [profile_text, resume_text] if t])
    if not combined:
        raise SystemExit("[extract] No PDF content found. Ensure Profile.pdf or Resume.pdf exists.")

    name, headline = parse_name_and_headline(profile_text or resume_text)
    about = parse_about(profile_text or resume_text)
    skills = parse_skills(combined)
    experience = parse_experience(resume_text or profile_text)

    data = {
        "name": name or "Drew Mutchnik",
        "headline": headline or "Software Engineer",
        "about": about or "",
        "email": "",
        "headshot": "images/headshot.jpg",
        "social": {
            "linkedin": "https://www.linkedin.com/in/drew-mutchnik-4a25b6288/",
            "github": "",
            "twitter": ""
        },
        "skills": skills[:40],
        "experience": experience[:10],
        "projects": []
    }
    return data


def main():
    data = build_profile()
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print(f"[extract] Wrote {OUTPUT_JSON}")


if __name__ == "__main__":
    main()


