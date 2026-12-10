# MVP Feature List (Frozen Scope)

Following Blueprint Section 5.1 & Section 17 (Scope Creep Prevention), features are strictly tiered so MVP ships cleanly before v1.1 enhancements.

## 1. Must Have (MVP — Phases 2–5)

| ID | Feature | Phase | Status |
| --- | --- | --- | --- |
| MVP-01 | User registration, login, token refresh, profile & secure password hashing | Phase 2 | Implemented |
| MVP-02 | Create, list, retrieve, update, delete job applications (`company`, `role_title`, `location`, `source`, `job_url`, `jd_text`, `status`, `applied_date`, `follow_up_date`, `salary_range`, `notes`) | Phase 2 | Implemented |
| MVP-03 | Strict per-user ownership isolation & status transition history logging | Phase 2 | Implemented |
| MVP-04 | Filter & search applications by status, source, company/role, and date range | Phase 2 | Implemented |
| MVP-05 | React + Vite frontend with auth, protected routes, and drag-and-drop Kanban board | Phase 3 | Planned |
| MVP-06 | Resume upload (PDF/DOCX) with text extraction, paste fallback, and review/edit UI | Phase 4 | Planned |
| MVP-07 | AI Match Analysis: Gemini structured JSON extraction + Pydantic validation + Python deterministic skill matching & explainable score | Phase 5 | Planned |
| MVP-08 | AI Bullet Suggestions (grounded in real resume facts, post-check for fabricated skills) | Phase 5 | Planned |
| MVP-09 | AI Cover Letter, Recruiter Email, and Follow-up Email generation (versioned & editable) | Phase 5 | Planned |
| MVP-10 | Per-user daily AI quota tracking, caching of prior analyses, timeouts & graceful error handling | Phase 5 | Planned |

## 2. Should Have (v1.1 — Phase 6)
- **V1.1-01**: Analytics dashboard with charts (applications by status, applications per week, response rate, top recurring missing skills).
- **V1.1-02**: Multiple resume versions (e.g., Full-Stack vs. Data Analyst) linked per application.
- **V1.1-03**: Copy-to-clipboard and DOCX/PDF export for generated documents.
- **V1.1-04**: Follow-up reminders surfaced on the dashboard.

## 3. Out of Scope for Version 1 (Future)
- Recruiter-facing portal or two-sided marketplace.
- Browser extension / URL scraping for automatic JD import.
- Scanned image-only PDF OCR.
- Mock interview question generator, automated email sending, or vector-DB semantic matching.
