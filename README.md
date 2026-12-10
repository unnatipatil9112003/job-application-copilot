# AI Job Application Copilot

A full-stack, AI-powered web application that helps job seekers tailor their resume to each job description, generate cover letters and recruiter outreach emails, track every application on a Kanban board, and learn which skills they miss most across applications.

## Problem

Job seekers—especially fresh graduates and early-career developers applying to dozens of roles—struggle with:
1. **Generic resumes getting rejected** by Applicant Tracking Systems (ATS) or keyword-skimming recruiters.
2. **Slow manual tailoring** (30–60 minutes per job description).
3. **Repetitive writing** of cover letters and recruiter follow-up emails.
4. **Lost applications** tracked across messy spreadsheets or notes, losing track of which resume version was sent and when to follow up.
5. **No feedback loop** on recurring missing skills across applications.

## Core Features (Blueprint Scope)

- **Authentication & Privacy**: JWT-based registration, login, token refresh, per-user data isolation, and account/resume deletion.
- **Master Resume Management**: Upload PDF/DOCX or paste resume text, review parsed data, and maintain multiple resume versions.
- **Application Tracker**: Full CRUD for job applications with status tracking (`saved`, `applied`, `interview`, `offer`, `rejected`), automatic `status_history` logging, notes, and follow-up dates.
- **Deterministic + AI Match Analysis** *(Phase 5)*: Structured JSON extraction via Gemini API + Pydantic validation + Python skill normalization and transparent match scoring.
- **Tailored Document Generation** *(Phase 5)*: Honest, grounded resume bullet suggestions, cover letters, recruiter outreach emails, and follow-up emails.
- **Analytics Dashboard** *(Phase 6)*: Applications per week, response rate, follow-up reminders, and top recurring missing skills.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Backend | Python, Django, Django REST Framework, SimpleJWT |
| Database | PostgreSQL (production) / SQLite (local development) |
| Frontend *(Phase 3+)* | React, Vite, React Router, Tailwind CSS, TanStack Query |
| AI & Validation *(Phase 5)* | Google Gemini API (free tier), Pydantic |
| Testing | `pytest`, `pytest-django`, Django REST `APITestCase` |

## Current Project Status

- **Phase 0 (Foundations)**: Git repository, Python virtual environment, `.gitignore`, `.env.example`, and project `README.md`.
- **Phase 1 (Planning & Design)**: User stories, frozen MVP feature list, Entity-Relationship diagram, and wireframes for the 5 core screens under [`docs/planning/`](docs/planning/).
- **Phase 2 (Backend Foundation)**: Django project (`backend/config`) with `accounts`, `resumes`, and `applications` apps, full relational schema & migrations, Django Admin registration, JWT auth endpoints, Applications CRUD + status history + filters + strict ownership permissions, and automated tests.

## Quick Start (Backend)

```powershell
# 1. Create / activate virtual environment
.venv\Scripts\Activate.ps1

# 2. Install dependencies
pip install -r backend\requirements.txt

# 3. Copy environment variables
Copy-Item .env.example .env

# 4. Run migrations & create superuser (optional)
cd backend
python manage.py migrate
python manage.py createsuperuser

# 5. Run the development server
python manage.py runserver
```

## Running Tests

```powershell
cd backend
pytest
```
