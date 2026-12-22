import { useEffect, useState } from "react";
import { CheckCircle2, FileText, Star, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { EmptyState } from "../components/FeedbackStates";
import { ResumeUploader } from "../components/ResumeUploader";
import { loadUserResumes, saveUserResumes } from "../utils/resumeStorage";

export function ResumesPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [resumes, setResumes] = useState(() => loadUserResumes(user?.id));
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const loaded = loadUserResumes(user?.id);
    setResumes(loaded);
    setSelectedId(loaded[0]?.id || null);
  }, [user?.id]);

  const persist = (nextResumes) => {
    setResumes(nextResumes);
    saveUserResumes(user?.id, nextResumes);
  };

  const handleSaveNew = ({ title, raw_text, is_master, fileName }) => {
    const newResume = {
      id: `${Date.now()}`,
      title,
      raw_text,
      is_master,
      fileName,
      updated_at: new Date().toISOString(),
    };
    const next = is_master
      ? [newResume, ...resumes.map((r) => ({ ...r, is_master: false }))]
      : [newResume, ...resumes];
    persist(next);
    setSelectedId(newResume.id);
    toast.success(`Saved "${title}"`);
  };

  const handleSetMaster = (id) => {
    const next = resumes.map((r) => ({ ...r, is_master: r.id === id }));
    persist(next);
    toast.success("Master resume updated");
  };

  const handleDelete = (id) => {
    const next = resumes.filter((r) => r.id !== id);
    persist(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id || null);
    }
    toast.success("Resume removed");
  };

  const selected = resumes.find((r) => r.id === selectedId) || null;

  const handleUpdateSelectedText = (newText) => {
    if (!selected) return;
    const next = resumes.map((r) =>
      r.id === selected.id
        ? { ...r, raw_text: newText, updated_at: new Date().toISOString() }
        : r
    );
    persist(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950">
            Resumes Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your master resume and role-specific versions (e.g. Full-Stack vs. Backend).
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
          Browser Draft Mode · Phase 4 adds server PDF/DOCX parsing
        </span>
      </div>

      <ResumeUploader onSaveResume={handleSaveNew} />

      {resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes saved yet"
          description="Add your master resume above so you can preview skill matches in any application's Analysis tab."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            {resumes.map((resume) => (
              <div
                key={resume.id}
                onClick={() => setSelectedId(resume.id)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  selected?.id === resume.id
                    ? "border-indigo-400 bg-indigo-50/40 ring-2 ring-indigo-500/15"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-display text-sm font-bold text-slate-900">
                        {resume.title}
                      </p>
                      {resume.is_master && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Master
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Updated {new Date(resume.updated_at).toLocaleDateString()}
                      {resume.fileName ? ` · ${resume.fileName}` : ""}
                    </p>
                  </div>

                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {!resume.is_master && (
                      <button
                        type="button"
                        onClick={() => handleSetMaster(resume.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600"
                        title="Set as master resume"
                        aria-label={`Set ${resume.title} as master`}
                      >
                        <Star className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(resume.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete resume"
                      aria-label={`Delete ${resume.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
            {selected ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Review &amp; Edit: {selected.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Changes auto-save locally and immediately power JD keyword previews.
                    </p>
                  </div>
                </div>
                <textarea
                  rows={12}
                  value={selected.raw_text}
                  onChange={(e) => handleUpdateSelectedText(e.target.value)}
                  className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
