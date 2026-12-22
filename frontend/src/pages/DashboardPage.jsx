import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Plus,
  Send,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApplications, useCreateApplication } from "../hooks/useApplications";
import { ApplicationFormModal } from "../components/ApplicationFormModal";
import { EmptyState, ErrorState, LoadingSkeleton } from "../components/FeedbackStates";
import { StatsChart } from "../components/StatsChart";
import { StatusBadge } from "../components/StatusBadge";

export function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useApplications({
    ordering: "-updated_at",
  });
  const createMutation = useCreateApplication();

  const applications = data?.results || [];
  const totalCount = data?.count ?? applications.length;
  const appliedCount = applications.filter((a) => a.status === "applied").length;
  const interviewCount = applications.filter((a) => a.status === "interview").length;
  const offerCount = applications.filter((a) => a.status === "offer").length;
  const activePipeline = appliedCount + interviewCount + offerCount;
  const responseRate =
    activePipeline > 0
      ? Math.round(((interviewCount + offerCount) / activePipeline) * 100)
      : 0;

  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingFollowUps = applications
    .filter(
      (app) =>
        app.follow_up_date &&
        app.status !== "rejected" &&
        app.status !== "offer"
    )
    .sort((a, b) => a.follow_up_date.localeCompare(b.follow_up_date))
    .slice(0, 5);

  const recentApps = applications.slice(0, 5);

  const handleCreate = async (payload) => {
    await createMutation.mutateAsync(payload);
    toast.success(`Added ${payload.company} — ${payload.role_title}`);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950">
            Welcome back, {user?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here is your job search pipeline and upcoming follow-up activity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/board"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            Open Kanban Board
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Application
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : (
        <>
          {/* KPI Row */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Total Tracked"
              value={totalCount}
              icon={Briefcase}
              accent="bg-slate-100 text-slate-700"
            />
            <KpiCard
              label="Applied"
              value={appliedCount}
              icon={Send}
              accent="bg-indigo-50 text-indigo-600"
            />
            <KpiCard
              label="Interviews"
              value={interviewCount}
              icon={Sparkles}
              accent="bg-violet-50 text-violet-600"
            />
            <KpiCard
              label="Response Rate"
              value={`${responseRate}%`}
              subtitle={offerCount > 0 ? `${offerCount} offer(s)` : "Interview + Offer ratio"}
              icon={TrendingUp}
              accent="bg-emerald-50 text-emerald-600"
            />
          </div>

          {applications.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No job applications tracked yet"
              description="Add your first target role to start tracking statuses, follow-up dates, and job descriptions."
              action={
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Add your first application
                </button>
              }
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Chart */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-7">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Applications by Status
                    </h2>
                    <p className="text-xs text-slate-500">
                      Live breakdown across your Kanban stages
                    </p>
                  </div>
                </div>
                <StatsChart applications={applications} />
              </div>

              {/* Follow-up Reminders */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-amber-600" />
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Follow-Up Reminders
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-slate-400">
                    {upcomingFollowUps.length} scheduled
                  </span>
                </div>

                {upcomingFollowUps.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center">
                    <CheckCircle2 className="mx-auto h-6 w-6 text-slate-400" />
                    <p className="mt-2 text-xs text-slate-500">
                      No pending follow-up dates. Set a follow-up date on any application to see reminders here.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {upcomingFollowUps.map((app) => {
                      const isDue = app.follow_up_date <= todayIso;
                      return (
                        <li key={app.id}>
                          <Link
                            to={`/applications/${app.id}`}
                            className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-2.5 transition hover:border-indigo-200 hover:bg-indigo-50/30"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {app.company}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {app.role_title}
                              </p>
                            </div>
                            <span
                              className={`ml-3 shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-medium ${
                                isDue
                                  ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {isDue ? `Due ${app.follow_up_date}` : app.follow_up_date}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Recent Applications */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-12">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Recently Updated Applications
                  </h2>
                  <Link
                    to="/board"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    View all
                  </Link>
                </div>
                <div className="divide-y divide-slate-100">
                  {recentApps.map((app) => (
                    <Link
                      key={app.id}
                      to={`/applications/${app.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 transition hover:bg-slate-50/70 sm:px-2 sm:rounded-xl"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">
                          {app.company}{" "}
                          <span className="font-normal text-slate-500">
                            — {app.role_title}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {app.location || "Location unspecified"}
                          {app.applied_date ? ` · Applied ${app.applied_date}` : ""}
                        </p>
                      </div>
                      <StatusBadge status={app.status} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <ApplicationFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}

function KpiCard({ label, value, subtitle, icon: Icon, accent }) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 font-mono text-3xl font-bold text-slate-950">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}
