# Entity-Relationship (ER) Diagram

Database schema designed per Blueprint Section 9. All user-owned tables enforce row-level ownership filtering (`user_id = request.user.id`), and status transitions are recorded in a dedicated `status_history` table to power time-to-response analytics.

```mermaid
erDiagram
    USERS ||--o{ RESUMES : owns
    USERS ||--o{ APPLICATIONS : owns
    USERS ||--o{ AI_USAGE_LOGS : generates
    RESUMES ||--o{ APPLICATIONS : "used_for (optional)"
    RESUMES ||--o{ ANALYSES : "analysed_against"
    APPLICATIONS ||--o{ STATUS_HISTORY : logs
    APPLICATIONS ||--o{ ANALYSES : has
    APPLICATIONS ||--o{ GENERATED_DOCUMENTS : produces

    USERS {
        bigint id PK
        string email UK
        string username UK
        string password
        string first_name
        string last_name
        datetime date_joined
    }

    RESUMES {
        bigint id PK
        bigint user_id FK
        string title
        string file
        text raw_text
        json parsed_json
        boolean is_master
        datetime created_at
        datetime updated_at
    }

    APPLICATIONS {
        bigint id PK
        bigint user_id FK
        bigint resume_id FK
        string company
        string role_title
        string location
        string source
        url job_url
        text jd_text
        string status
        date applied_date
        date follow_up_date
        string salary_range
        text notes
        datetime created_at
        datetime updated_at
    }

    STATUS_HISTORY {
        bigint id PK
        bigint application_id FK
        string from_status
        string to_status
        datetime changed_at
    }

    ANALYSES {
        bigint id PK
        bigint application_id FK
        bigint resume_id FK
        float match_score
        json matched_skills
        json missing_skills
        json keywords
        json suggestions
        string model_name
        datetime created_at
    }

    GENERATED_DOCUMENTS {
        bigint id PK
        bigint application_id FK
        string doc_type
        text content
        int version
        datetime created_at
    }

    AI_USAGE_LOGS {
        bigint id PK
        bigint user_id FK
        string feature
        string status
        int input_chars
        datetime created_at
    }
```

## Key Design Decisions

1. **Dedicated `status_history` table**: Overwriting `applications.status` alone loses when a user moved from `saved` -> `applied` -> `interview`. Storing each transition enables accurate response-rate and time-to-response metrics.
2. **Nullable `applications.resume_id` with `SET_NULL`**: Deleting an old resume version does not delete the job application record.
3. **Privacy-first `ai_usage_logs`**: Stores only `feature`, `status`, `input_chars`, and `created_at`—never full resume or JD text.
4. **Composite & single-column indexes**: Indexed on `(user, status)`, `(user, created_at)`, and `(application, changed_at)` for fast filtering and dashboard aggregation.
