const RESUMES_KEY_PREFIX = "copilot_resumes_user_";

export function loadUserResumes(userId) {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`${RESUMES_KEY_PREFIX}${userId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserResumes(userId, resumes) {
  if (!userId) return;
  localStorage.setItem(`${RESUMES_KEY_PREFIX}${userId}`, JSON.stringify(resumes));
}

const KNOWN_TECH_SKILLS = [
  "python",
  "django",
  "drf",
  "react",
  "javascript",
  "typescript",
  "postgresql",
  "postgres",
  "sql",
  "sqlite",
  "docker",
  "redis",
  "celery",
  "git",
  "github",
  "rest",
  "api",
  "tailwind",
  "html",
  "css",
  "node",
  "aws",
  "linux",
  "pytest",
  "vitest",
  "jwt",
  "ci/cd",
];

/**
 * Computes a deterministic client-side keyword preview between a JD and master resume.
 * Full Gemini JSON extraction & Pydantic validation will run on the backend in Phase 5.
 */
export function computeLocalMatchPreview(jdText = "", resumeText = "") {
  const normalizedJd = jdText.toLowerCase();
  const normalizedResume = resumeText.toLowerCase();

  const jdSkills = KNOWN_TECH_SKILLS.filter((skill) =>
    normalizedJd.includes(skill)
  );
  const matched = jdSkills.filter((skill) => normalizedResume.includes(skill));
  const missing = jdSkills.filter((skill) => !normalizedResume.includes(skill));
  const score =
    jdSkills.length > 0 ? Math.round((matched.length / jdSkills.length) * 100) : null;

  return { jdSkills, matched, missing, score };
}
