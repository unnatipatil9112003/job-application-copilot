import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Loader2,
  MapPin,
  Pencil,
  Save,
  Trash2,
} from "lucide-react";
import { APPLICATION_STATUSES, SOURCE_MAP } from "../constants/applications";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  useApplication,
  useDeleteApplication,
  useUpdateApplication,
  useUpdateApplicationStatus,
} from "../hooks/useApplications";
import { AnalysisPanel } from "../components/AnalysisPanel";
import { ApplicationFormModal } from "../components/ApplicationFormModal";
import { DocumentEditor } from "../components/DocumentEditor";
import { ErrorState, LoadingSkeleton } from "../components/FeedbackStates";
import { StatusBadge } from "../components/StatusBadge";
import { loadUserResumes } from "../utils/resumeStorage";

const DETAIL_TABS = [
  { key: "jd", label: "JD" },
  { key: "analysis", label: "Analysis" },
  { key: "documents", label: "Documents" },
  { key: "notes", label: "Notes" },
];

export function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("jd");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: app, isLoading, isError, error, refetch } = useApplication(id);
  const updateMutation = useUpdateApplication(id);
  const statusMutation = useUpdateApplicationStatus();
  const deleteMutation = useDeleteApplication();

  const [jdDraft, setJdDraft] = useState("");
  const [notesDraft, setNotesDraft] = useState("");
  const [followUpDraft, setFollowUpDraft] = useState("");

  useEffect(() => {
    if (app) {
      setJdDraft(app.jd_text || "");
      setNotesDraft(app.notes || "");
      setFollowUpDraft(app.follow_up_date || "");
    }
  }, [app]);

  const masterResume = (() => {
    const resumes = loadUserResumes(user?.id);
    return resumes.find((r) => r.is_master) || resumes[0] || null;
  })();

  const handleStatusChange = async (newStatus) => {
    if (!app || app.status === newStatus) return;
    try {
      await statusMutation.mutateAsync({ id: app.id, status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.message || "Could not update status.");
    }
  };

  const handleSaveJd = async () => {
    try {
      await updateMutation.mutateAsync({ jd_text: jdDraft });
      toast.success("Job description saved");
    } catch (err) {
      toast.error(err.message || "Failed to save job description.");
    }
  };

  const handleSaveNotes = async () => {
    try {
      await updateMutation.mutateAsync({
        notes: notesDraft,
        follow_up_date: followUpDraft || null,
      });
      toast.success("Notes and follow-up date saved");
    } catch (err) {
      toast.error(err.message || "Failed to save notes.");
    }
  };

  const handleModalUpdate = async (payload) => {
    await updateMutation.mutateAsync(payload);
    toast.success("Application updated");
    setIsEditOpen(false);
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(app.id);
      toast.success("Application deleted");
      navigate("/board", { replace: true });
    } catch (err) {
      toast.error(err.message || "Failed to delete application.");
    }
  };

  if (isLoading) {
    return <LoadingSkeleton rows={4} />;
  }

  if (isError || !app) {
    return (
      <div className="space-y-4">
        <Link
          to="/board"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>
        <ErrorState
          title="Application not found"
          message={error?.message || "This application may have been deleted."}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/board"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Board
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-slate-950">
              {app.company} — {app.role_title}
            </h1>
            <StatusBadge status={app.status} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
            {app.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {app.location}
              </span>
            )}
            <span>Source: {SOURCE_MAP[app.source] || app.source}</span>
            {app.salary_range && <span>Compensation: {app.salary_range}</span>}
            {app.applied_date && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Applied {app.applied_date}
              </span>
            )}
            {app.job_url && (
              <a
                href={app.job_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Open job post
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={app.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            aria-label="Application status"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500"
          >
            {APPLICATION_STATUSES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5">
              <span className="text-xs font-semibold text-rose-800">Confirm?</span>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Yes, delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-2" aria-label="Application Detail Tabs">
          {DETAIL_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === tab.key
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Panels */}
      {activeTab === "jd" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Job Description
              </h2>
              <p className="text-xs text-slate-500">
                Keep the exact JD pasted here so keyword analysis and tailoring stay accurate.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveJd}
              disabled={updateMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
            >
              {updateMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save JD
            </button>
          </div>

          <textarea
            rows={14}
            value={jdDraft}
            onChange={(e) => setJdDraft(e.target.value)}
            placeholder="Paste the job description text here..."
            className="mt-4 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
          />
        </div>
      )}

      {activeTab === "analysis" && (
        <AnalysisPanel application={app} masterResume={masterResume} />
      )}

      {activeTab === "documents" && (
        <DocumentEditor application={app} userName={user?.name} />
      )}

      {activeTab === "notes" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Notes &amp; Follow-Up Schedule
              </h2>
              <p className="text-xs text-slate-500">
                Track recruiter contacts, interview feedback, and your next follow-up date.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveNotes}
              disabled={updateMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
            >
              {updateMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save Notes
            </button>
          </div>

          <div className="mt-4 max-w-xs">
            <label
              htmlFor="detail-followup"
              className="block text-xs font-semibold text-slate-700"
            >
              Follow-Up Date
            </label>
            <input
              id="detail-followup"
              type="date"
              value={followUpDraft}
              onChange={(e) => setFollowUpDraft(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="detail-notes"
              className="block text-xs font-semibold text-slate-700"
            >
              Application Notes
            </label>
            <textarea
              id="detail-notes"
              rows={8}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write recruiter names, referral details, questions asked in rounds..."
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>
        </div>
      )}

      <ApplicationFormModal
        key={app.id}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleModalUpdate}
        initialValues={app}
        isSubmitting={updateMutation.isPending}
      />
    </div>
  );
}
