import { CheckCircle2, Clock, Info, Sparkles, AlertCircle } from "lucide-react";
import { STATUS_MAP } from "../constants/applications";
import { computeLocalMatchPreview } from "../utils/resumeStorage";

export function AnalysisPanel({ application, masterResume }) {
  const preview = computeLocalMatchPreview(
    application?.jd_text || "",
    masterResume?.raw_text || ""
  );
  const score = preview.score;
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    score !== null ? circumference - (score / 100) * circumference : circumference;

  return (
    <div className="space-y-6">
      {/* Match Score & Formula Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Match Estimate &amp; Skill Gap Preview
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Transparent formula: 60% required skills + 25% preferred skills + 15% tool overlap
              (Phase 5 adds Gemini JSON extraction).
            </p>
          </div>
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {masterResume ? `Resume: ${masterResume.title}` : "No Master Resume Selected"}
          </span>
        </div>

        {!application?.jd_text?.trim() ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            Paste a Job Description in the <strong>JD</strong> tab to preview matched and missing
            keywords.
          </div>
        ) : !masterResume ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            Save a master resume on the <strong>Resumes</strong> page to compare skills against this JD.
          </div>
        ) : (
          <div className="mt-6 grid items-center gap-6 md:grid-cols-12">
            {/* Score Ring */}
            <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50 p-5 md:col-span-4">
              <div className="relative flex h-24 w-24 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="8"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                <span className="absolute font-mono text-xl font-bold text-slate-950">
                  {score !== null ? `${score}%` : "N/A"}
                </span>
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-600">
                Keyword Match Estimate
              </p>
            </div>

            {/* Skill Chips */}
            <div className="space-y-4 md:col-span-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Matched Skills ({preview.matched.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {preview.matched.length > 0 ? (
                    preview.matched.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">No direct keyword matches yet.</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                  Missing / Unmatched Keywords ({preview.missing.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {preview.missing.length > 0 ? (
                    preview.missing.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">
                      All detected JD keywords appear in your resume.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Status History Timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-slate-500" />
          <h3 className="font-display text-base font-bold text-slate-900">
            Status History
          </h3>
        </div>

        {!application?.status_history || application.status_history.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No transitions recorded yet.</p>
        ) : (
          <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4">
            {application.status_history.map((entry) => {
              const toMeta = STATUS_MAP[entry.to_status] || STATUS_MAP.saved;
              const fromLabel = entry.from_status
                ? STATUS_MAP[entry.from_status]?.label || entry.from_status
                : "Created";
              return (
                <li key={entry.id} className="relative text-sm">
                  <span
                    className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${toMeta.dotClass}`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-slate-800">
                      {fromLabel} &rarr;{" "}
                      <span className="font-semibold text-slate-950">{toMeta.label}</span>
                    </p>
                    <time className="font-mono text-xs text-slate-400">
                      {new Date(entry.changed_at).toLocaleString()}
                    </time>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
