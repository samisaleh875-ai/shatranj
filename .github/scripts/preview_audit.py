#!/usr/bin/env python3
"""Read-only preflight audit for the Shatranj preview branch."""
from __future__ import annotations
import json, re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
REPORT = ROOT / "preview" / "audit-report.json"
HTML_EXT = {".html", ".htm"}
SKIP_SCHEMES = {"http", "https", "mailto", "tel", "data", "javascript"}
FEN_RE = re.compile(r"(?<![A-Za-z0-9/])(?:[rnbqkpRNBQKP1-8/]{15,})\s+[wb]\s+(?:K?Q?k?q?|-)(?:\s+(?:-|[a-h][36]))?\s+\d+\s+\d+")

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links, self.ids = [], Counter()
        self.lang = self.direction = None
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang, self.direction = a.get("lang"), a.get("dir")
        if "id" in a:
            self.ids[a["id"]] += 1
        for key in ("href", "src", "poster"):
            if a.get(key):
                self.links.append((tag, key, a[key]))

def local_target(page: Path, raw: str):
    u = urlsplit(raw.strip())
    if u.scheme.lower() in SKIP_SCHEMES or u.netloc or raw.startswith("#"):
        return None
    if not u.path:
        return None
    target = (ROOT / u.path.lstrip("/")) if u.path.startswith("/") else (page.parent / u.path)
    target = target.resolve()
    try:
        target.relative_to(ROOT.resolve())
    except ValueError:
        return "OUTSIDE_REPO"
    if target.is_dir():
        target /= "index.html"
    if not target.exists() and not target.suffix:
        target = next((p for p in (target.with_suffix(".html"), target / "index.html") if p.exists()), target)
    return target

def main():
    pages = sorted(p for p in ROOT.rglob("*") if p.is_file() and p.suffix.lower() in HTML_EXT
                   and ".git" not in p.parts and "node_modules" not in p.parts)
    broken, duplicate_ids, metadata = [], [], []
    fen_count = 0
    for page in pages:
        try:
            source = page.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            metadata.append({"file": str(page.relative_to(ROOT)), "issue": "non_utf8_html"})
            continue
        parser = PageParser()
        try:
            parser.feed(source)
        except Exception as exc:
            metadata.append({"file": str(page.relative_to(ROOT)), "issue": "html_parse_error", "detail": str(exc)})
        if page.name.lower() != "404.html":
            if not parser.lang: metadata.append({"file": str(page.relative_to(ROOT)), "issue": "missing_html_lang"})
            if not parser.direction: metadata.append({"file": str(page.relative_to(ROOT)), "issue": "missing_html_dir"})
        duplicate_ids.extend({"file": str(page.relative_to(ROOT)), "id": ident, "count": count}
                             for ident, count in parser.ids.items() if count > 1)
        fen_count += len(FEN_RE.findall(source))
        for tag, attr, raw in parser.links:
            target = local_target(page, raw)
            if target is None: continue
            if target == "OUTSIDE_REPO":
                broken.append({"file": str(page.relative_to(ROOT)), "attribute": attr, "target": raw, "issue": "path_outside_repo"})
            elif not target.exists():
                broken.append({"file": str(page.relative_to(ROOT)), "attribute": attr, "target": raw, "issue": "missing_local_target"})
    # Structured-data and cross-reference checks for the learning ecosystem.
    json_findings = []
    json_counts = {}
    datasets = {
        "search-index.json": "items",
        "search-content.json": "items",
        "course-lessons.json": "lessons",
        "assessment-questions.json": "questions",
        "practice-tasks.json": "tasks",
        "book-materials.json": "items",
    }
    loaded = {}
    for filename, list_key in datasets.items():
        path = ROOT / "preview" / filename
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            rows = data.get(list_key, [])
            if not isinstance(rows, list):
                raise ValueError(f"{list_key} is not an array")
            loaded[filename] = rows
            json_counts[filename] = len(rows)
            if not isinstance(data.get("version"), int):
                json_findings.append({"file": str(path.relative_to(ROOT)), "issue": "missing_or_invalid_version"})
            keys = ("path", "title") if filename in {"search-index.json", "search-content.json", "book-materials.json"} else ("id",)
            for key in keys:
                values = [str(row.get(key, "")).strip() for row in rows if isinstance(row, dict)]
                if any(not value for value in values):
                    json_findings.append({"file": str(path.relative_to(ROOT)), "issue": "missing_" + key})
                duplicates = [value for value, count in Counter(values).items() if value and count > 1]
                if duplicates:
                    json_findings.append({"file": str(path.relative_to(ROOT)), "issue": "duplicate_" + key, "values": duplicates[:30]})
            for row in rows:
                if not isinstance(row, dict):
                    json_findings.append({"file": str(path.relative_to(ROOT)), "issue": "non_object_entry"})
                    continue
                if filename == "book-materials.json":
                    for key in ("group", "description", "body"):
                        if not str(row.get(key, "")).strip():
                            json_findings.append({"file": str(path.relative_to(ROOT)), "item": row.get("title", ""), "issue": "empty_" + key})
        except (OSError, UnicodeDecodeError, json.JSONDecodeError, ValueError) as exc:
            json_findings.append({"file": str(path.relative_to(ROOT)), "issue": "dataset_load_error", "detail": str(exc)})

    lessons = loaded.get("course-lessons.json", [])
    questions = loaded.get("assessment-questions.json", [])
    tasks = loaded.get("practice-tasks.json", [])
    lesson_ids = {x.get("id") for x in lessons if isinstance(x, dict)}
    question_ids = [x.get("id") for x in questions if isinstance(x, dict)]
    task_ids = [x.get("id") for x in tasks if isinstance(x, dict)]
    for question in questions:
        if not isinstance(question, dict):
            continue
        if question.get("lessonId") not in lesson_ids:
            json_findings.append({"file": "preview/assessment-questions.json", "item": question.get("id"), "issue": "orphan_lesson_reference"})
        options = question.get("options")
        answer = question.get("correctIndex")
        if not isinstance(options, list) or not isinstance(answer, int) or not 0 <= answer < len(options):
            json_findings.append({"file": "preview/assessment-questions.json", "item": question.get("id"), "issue": "invalid_answer_index"})
    for task in tasks:
        if isinstance(task, dict) and task.get("courseId") not in {x.get("courseId") for x in lessons if isinstance(x, dict)}:
            json_findings.append({"file": "preview/practice-tasks.json", "item": task.get("id"), "issue": "orphan_course_reference"})

    report = {
        "scope": "read-only static preflight; heuristic findings require human review",
        "html_pages_scanned": len(pages),
        "fen_like_strings_detected": fen_count,
        "broken_local_references": broken,
        "duplicate_ids": duplicate_ids,
        "html_metadata_findings": metadata,
        "structured_data_counts": json_counts,
        "structured_data_findings": json_findings,
        "limitations": [
            "Does not execute JavaScript or validate chess legality.",
            "Structured-data checks validate shape and selected references, not educational correctness or answer quality.",
            "FEN detection is heuristic; every position needs a chess-library legality check.",
            "Does not determine copyright or license status.",
            "Does not replace real mobile/desktop browser testing."
        ]
    }
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "
", encoding="utf-8")
    print(json.dumps({k: len(v) if isinstance(v, list) else v for k, v in report.items()}, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
