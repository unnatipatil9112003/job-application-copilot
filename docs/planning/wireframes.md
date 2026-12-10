# Wireframes — 5 Core Screens

Wireframe layouts for the 5 primary screens identified in Blueprint Sections 14 and 15 (Phase 1).

---

## Screen 1: Landing & Auth (Login / Register)

```text
+-------------------------------------------------------------------+
| [Logo] AI Job Application Copilot          [Login] [Get Started]  |
+-------------------------------------------------------------------+
|                                                                   |
|   Tailor every resume in 5 minutes, not 45.                       |
|   Paste a JD -> See missing skills -> Rewrite bullets -> Track.   |
|                                                                   |
|   +-------------------------------+                               |
|   | Create Account / Sign In      |                               |
|   | Name:     [_________________] |                               |
|   | Email:    [_________________] |                               |
|   | Password: [_________________] |                               |
|   | [        Continue         ] |                               |
|   +-------------------------------+                               |
+-------------------------------------------------------------------+
```

---

## Screen 2: Dashboard (Overview & Insights)

```text
+-------------------------------------------------------------------+
| Copilot   [Dashboard] [Board] [Resumes] [Settings]      [Priya v] |
+-------------------------------------------------------------------+
| KPI Row:                                                          |
| [ Total: 24 ]  [ Applied: 14 ]  [ Interviews: 4 ]  [ Rate: 28% ]  |
+-------------------------------------------------------------------+
| Applications / Week (Chart)      | Follow-Up Reminders            |
|  |   _                           | - Razorpay (Backend) - Today   |
|  | _| |_   _                     | - Zerodha (Fullstack) - In 2d  |
|  |_| | |_| |_                    |                                |
+----------------------------------+--------------------------------+
| Top Missing Skills Across JDs                                     |
| [ Docker (11) ]  [ Redis (8) ]  [ TypeScript (6) ]  [ AWS (5) ]   |
+-------------------------------------------------------------------+
```

---

## Screen 3: Applications Kanban Board

```text
+-------------------------------------------------------------------+
| Search: [________]  Status: [All v]  Source: [All v]  [+ New App] |
+-------------------------------------------------------------------+
| SAVED (4)     | APPLIED (8)    | INTERVIEW (3)  | OFFER/REJ (2)   |
| +-----------+ | +------------+ | +------------+ | +-------------+ |
| | Swiggy    | | | Razorpay   | | | Postman    | | | Cred        | |
| | SDE-1     | | | Django Dev | | | Backend    | | | Rejected    | |
| | Match:78% | | | Match: 84% | | | Follow:Tue | | |             | |
| +-----------+ | +------------+ | +------------+ | +-------------+ |
+-------------------------------------------------------------------+
```

---

## Screen 4: Application Detail (Tabs: JD | Analysis | Documents | Notes)

```text
+-------------------------------------------------------------------+
| <- Back to Board | Razorpay — Junior Backend Engineer   [Applied v]|
| Resume: [Full-Stack Master v]                 [Run Match Analysis]|
+-------------------------------------------------------------------+
| [JD]  [*Analysis*]  [Documents]  [Notes]                          |
+-------------------------------------------------------------------+
|  ( 84% )  Match Estimate                                          |
|           Formula: 60% Required + 25% Preferred + 15% Tools       |
|                                                                   |
|  Matched Skills:   [Python] [Django] [REST APIs] [PostgreSQL]     |
|  Missing Skills:   [Docker] [Redis]                               |
|  Keywords to Add:  [celery] [rate limiting] [CI/CD]               |
|                                                                   |
|  Tailored Bullet Suggestions (editable):                          |
|  +-------------------------------------------------------------+  |
|  | * Built RESTful APIs in Django DRF with JWT auth...  [Copy] |  |
|  +-------------------------------------------------------------+  |
+-------------------------------------------------------------------+
```

---

## Screen 5: Resumes & Review Screen

```text
+-------------------------------------------------------------------+
| My Resumes                                        [+ Upload/Paste]|
+-------------------------------------------------------------------+
| * Full-Stack Master (Master)    Updated 2d ago    [Edit] [Delete] |
|   Data Analyst Resume           Updated 1w ago    [Edit] [Delete] |
+-------------------------------------------------------------------+
| Resume Editor / Parsing Review:                                   |
| Title: [Full-Stack Master        ]   [x] Set as Master Resume     |
| +---------------------------------------------------------------+ |
| | PRIYA SHARMA - B.Tech CSE 2025                                | |
| | Skills: Python, Django, React, PostgreSQL, Git...             | |
| | Experience: ...                                               | |
| +---------------------------------------------------------------+ |
|                                                [Save Changes]     |
+-------------------------------------------------------------------+
```
