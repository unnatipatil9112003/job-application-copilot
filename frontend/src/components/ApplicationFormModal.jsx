import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { APPLICATION_SOURCES, APPLICATION_STATUSES } from "../constants/applications";

const DEFAULT_FORM = {
  company: "",
  role_title: "",
  location: "",
  source: "linkedin",
  status: "saved",
  job_url: "",
  salary_range: "",
  applied_date: "",
  follow_up_date: "",
  jd_text: "",
  notes: "",
};

export function ApplicationFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialValues = null,
  isSubmitting = false,
}) {
  const [form, setForm] = useState(() =>
    initialValues
      ? {
          company: initialValues.company || "",
          role_title: initialValues.role_title || "",
          location: initialValues.location || "",
          source: initialValues.source || "other",
          status: initialValues.status || "saved",
          job_url: initialValues.job_url || "",
          salary_range: initialValues.salary_range || "",
          applied_date: initialValues.applied_date || "",
          follow_up_date: initialValues.follow_up_date || "",
          jd_text: initialValues.jd_text || "",
          notes: initialValues.notes || "",
        }
      : DEFAULT_FORM
  );
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.company.trim() || !form.role_title.trim()) {
      setError("Company and role title are required.");
      return;
    }

    const payload = {
      ...form,
      company: form.company.trim(),
      role_title: form.role_title.trim(),
      location: form.location.trim(),
      job_url: form.job_url.trim(),
      salary_range: form.salary_range.trim(),
      applied_date: form.applied_date || null,
      follow_up_date: form.follow_up_date || null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || "Failed to save application.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 id="app-modal-title" className="font-display text-lg font-bold text-slate-950">
              {initialValues ? "Edit Application" : "New Job Application"}
            </h2>
            <p className="text-xs text-slate-500">
              Save role metadata and paste the job description to keep everything in one place.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="app-company" className="block text-xs font-semibold text-slate-700">
                Company *
              </label>
              <input
                id="app-company"
                type="text"
                required
                value={form.company}
                onChange={(e) => updateField("company", e.target.value)}
                placeholder="e.g. Razorpay"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label htmlFor="app-role" className="block text-xs font-semibold text-slate-700">
                Role Title *
              </label>
              <input
                id="app-role"
                type="text"
                required
                value={form.role_title}
                onChange={(e) => updateField("role_title", e.target.value)}
                placeholder="e.g. Junior Backend Engineer"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="app-status" className="block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                id="app-status"
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="app-source" className="block text-xs font-semibold text-slate-700">
                Source
              </label>
              <select
                id="app-source"
                value={form.source}
                onChange={(e) => updateField("source", e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              >
                {APPLICATION_SOURCES.map((src) => (
                  <option key={src.value} value={src.value}>
                    {src.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="app-location" className="block text-xs font-semibold text-slate-700">
                Location
              </label>
              <input
                id="app-location"
                type="text"
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="Bengaluru / Remote"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="app-url" className="block text-xs font-semibold text-slate-700">
                Job URL
              </label>
              <input
                id="app-url"
                type="url"
                value={form.job_url}
                onChange={(e) => updateField("job_url", e.target.value)}
                placeholder="https://careers.company.com/..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label htmlFor="app-salary" className="block text-xs font-semibold text-slate-700">
                Salary / CTC Range
              </label>
              <input
                id="app-salary"
                type="text"
                value={form.salary_range}
                onChange={(e) => updateField("salary_range", e.target.value)}
                placeholder="e.g. 8-12 LPA"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="app-applied" className="block text-xs font-semibold text-slate-700">
                Applied Date
              </label>
              <input
                id="app-applied"
                type="date"
                value={form.applied_date}
                onChange={(e) => updateField("applied_date", e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label htmlFor="app-followup" className="block text-xs font-semibold text-slate-700">
                Follow-up Date
              </label>
              <input
                id="app-followup"
                type="date"
                value={form.follow_up_date}
                onChange={(e) => updateField("follow_up_date", e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div>
            <label htmlFor="app-jd" className="block text-xs font-semibold text-slate-700">
              Job Description (JD)
            </label>
            <textarea
              id="app-jd"
              rows={5}
              value={form.jd_text}
              onChange={(e) => updateField("jd_text", e.target.value)}
              placeholder="Paste the full job description here..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div>
            <label htmlFor="app-notes" className="block text-xs font-semibold text-slate-700">
              Notes
            </label>
            <textarea
              id="app-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="Referral contact, interview prep notes, etc."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {initialValues ? "Save changes" : "Create application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
