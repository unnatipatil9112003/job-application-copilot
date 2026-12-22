import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Link } from "react-router-dom";
import {
  KanbanSquare,
  List,
  Plus,
  Search,
  X,
} from "lucide-react";
import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  SOURCE_MAP,
} from "../constants/applications";
import { useToast } from "../context/ToastContext";
import {
  useApplications,
  useCreateApplication,
  useUpdateApplicationStatus,
} from "../hooks/useApplications";
import { ApplicationCard } from "../components/ApplicationCard";
import { ApplicationFormModal } from "../components/ApplicationFormModal";
import { EmptyState, ErrorState, LoadingSkeleton } from "../components/FeedbackStates";
import { KanbanColumn } from "../components/KanbanColumn";
import { StatusBadge } from "../components/StatusBadge";

export function ApplicationsBoardPage() {
  const toast = useToast();
  const [viewMode, setViewMode] = useState("board");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [appliedAfter, setAppliedAfter] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeApp, setActiveApp] = useState(null);

  const queryFilters = useMemo(
    () => ({
      search: search.trim() || undefined,
      status: statusFilter || undefined,
      source: sourceFilter || undefined,
      applied_after: appliedAfter || undefined,
      ordering: "-updated_at",
    }),
    [search, statusFilter, sourceFilter, appliedAfter]
  );

  const { data, isLoading, isError, error, refetch } = useApplications(queryFilters);
  const createMutation = useCreateApplication();
  const statusMutation = useUpdateApplicationStatus();

  const applications = data?.results || [];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const handleStatusChange = async (appId, newStatus) => {
    const current = applications.find((a) => a.id === appId);
    if (!current || current.status === newStatus) return;

    try {
      await statusMutation.mutateAsync({ id: appId, status: newStatus });
      toast.success(`Moved ${current.company} to ${newStatus}`);
    } catch (err) {
      toast.error(err.message || "Failed to update status.");
    }
  };

  const handleDragStart = (event) => {
    setActiveApp(event.active?.data?.current?.application || null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveApp(null);
    if (!over) return;

    const dragged = active?.data?.current?.application;
    const targetStatus = over?.data?.current?.status || over.id;
    if (dragged && targetStatus && dragged.status !== targetStatus) {
      handleStatusChange(dragged.id, String(targetStatus));
    }
  };

  const handleCreate = async (payload) => {
    await createMutation.mutateAsync(payload);
    toast.success(`Created ${payload.company} — ${payload.role_title}`);
    setIsCreateOpen(false);
  };

  const hasFilters = Boolean(search || statusFilter || sourceFilter || appliedAfter);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setSourceFilter("");
    setAppliedAfter("");
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950">
            Applications Pipeline
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Drag cards across columns to update stages and automatically log status history.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode("board")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "board"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <KanbanSquare className="h-3.5 w-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "list"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Application
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, role, location..."
            aria-label="Search applications"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:bg-white"
        >
          <option value="">All Statuses</option>
          {APPLICATION_STATUSES.map((st) => (
            <option key={st.value} value={st.value}>
              {st.label}
            </option>
          ))}
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          aria-label="Filter by source"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:bg-white"
        >
          <option value="">All Sources</option>
          {APPLICATION_SOURCES.map((src) => (
            <option key={src.value} value={src.value}>
              {src.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={appliedAfter}
            onChange={(e) => setAppliedAfter(e.target.value)}
            aria-label="Applied after date"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:bg-white"
          />
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              aria-label="Clear filters"
              title="Clear filters"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={KanbanSquare}
          title={hasFilters ? "No matching applications" : "Your pipeline is empty"}
          description={
            hasFilters
              ? "Try clearing or relaxing your search and date filters."
              : "Add your first job application to organize it across Saved, Applied, Interview, Offer, and Rejected."
          }
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Reset filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                New Application
              </button>
            )
          }
        />
      ) : viewMode === "board" ? (
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4">
            {APPLICATION_STATUSES.map((statusMeta) => (
              <KanbanColumn
                key={statusMeta.value}
                statusMeta={statusMeta}
                applications={applications.filter(
                  (app) => app.status === statusMeta.value
                )}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
          <DragOverlay>
            {activeApp ? (
              <ApplicationCard application={activeApp} isOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Company &amp; Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Applied</th>
                  <th className="px-4 py-3">Follow-Up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <Link
                        to={`/applications/${app.id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {app.company}
                      </Link>
                      <p className="text-xs text-slate-500">{app.role_title}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {SOURCE_MAP[app.source] || app.source}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {app.applied_date || "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-amber-700">
                      {app.follow_up_date || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ApplicationFormModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}
