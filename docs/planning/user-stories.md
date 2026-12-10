# User Stories — AI Job Application Copilot

Primary Persona: **Priya**, a 2025 Computer Science graduate applying to 30–50 Django/React roles who wants to understand why she isn't getting callbacks and cut tailoring time from 45 minutes to ~5 minutes per application.

Admin Persona: **System Maintainer**, who monitors AI usage quotas and user health via Django Admin.

---

## Epic 1: Authentication & Privacy
- **US-01**: As a job seeker, I can register with my email, name, and password so that I have a private workspace for my job search.
- **US-02**: As a returning user, I can log in and stay authenticated using JWT access and refresh tokens so my session is secure.
- **US-03**: As a privacy-conscious user, I can view my profile and delete my resumes or entire account so none of my personal data remains stored against my will.

## Epic 2: Master Resume Management
- **US-04**: As a job seeker, I can upload my resume (PDF or DOCX) or paste raw text once so I do not have to re-enter my background for every application.
- **US-05**: As a job seeker, I can review and edit the extracted resume text and mark a resume as my "master" resume (or keep role-specific versions like Full-Stack vs. Data Analyst).

## Epic 3: Application Tracking (CRUD & Kanban)
- **US-06**: As a job seeker, I can create a job application with company, role title, location, source (Naukri, LinkedIn, Referral, Company Site), job URL, JD text, and initial status.
- **US-07**: As a job seeker, I can view, search, and filter my applications by status, company/role, and date so I never lose track of where I applied.
- **US-08**: As a job seeker, I can move an application between statuses (`saved`, `applied`, `interview`, `offer`, `rejected`) and have every transition automatically recorded in status history.
- **US-09**: As a job seeker, I can add notes, salary range, applied date, and a follow-up date to each application so I know when and how to follow up.

## Epic 4: AI Match Analysis & Tailoring *(MVP — Phase 5)*
- **US-10**: As a job seeker, I can paste a JD and run a match analysis against my chosen resume to see a transparent match estimate score, matched skills, missing skills, and important keywords.
- **US-11**: As a job seeker, I can generate tailored resume bullet suggestions for a selected section that rewrite my real experience without fabricating skills I do not possess.
- **US-12**: As a job seeker, I can generate a tailored cover letter, recruiter outreach email, or follow-up email, edit it in-place, and copy or download it.
- **US-13**: As a job seeker, re-opening an analysed application shows the saved analysis and generated documents without consuming extra AI quota.

## Epic 5: Insights & Analytics *(v1.1 — Phase 6)*
- **US-14**: As a job seeker, I can see applications per week, response rate, due follow-up reminders, and the top skills I am missing most often across jobs so I know what to learn next.
