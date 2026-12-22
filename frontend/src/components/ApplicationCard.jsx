import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { CalendarClock, ExternalLink, GripVertical, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { APPLICATION_STATUSES, SOURCE_MAP } from "../constants/applications";

export function ApplicationCard({ application, onStatusChange, isOverlay = false }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `app-${application.id}`,
    data: { application },
    disabled: isOverlay,
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group rounded-2xl border bg-white p-3.5 shadow-xs transition ${
        isDragging
          ? "opacity-40 ring-2 ring-indigo-400"
          : isOverlay
            ? "rotate-1 border-indigo-300 shadow-xl ring-2 ring-indigo-500/20"
            : "border-slate-200/90 hover:border-indigo-200 hover:shadow-md"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Link
            to={`/applications/${application.id}`}
            className="block truncate font-display text-sm font-bold text-slate-900 hover:text-indigo-600"
          >
            {application.company}
          </Link>
          <p className="truncate text-xs font-medium text-slate-600">
            {application.role_title}
          </p>
        </div>

        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing"
          aria-label={`Drag ${application.company} ${application.role_title}`}
        >
          <GripVertical className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
        {application.source && (
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
            {SOURCE_MAP[application.source] || application.source}
          </span>
        )}
        {application.location && (
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0" />
            {application.location}
          </span>
        )}
      </div>

      {(application.follow_up_date || application.job_url) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
          {application.follow_up_date ? (
            <span className="inline-flex items-center gap-1 font-mono text-amber-700">
              <CalendarClock className="h-3 w-3" />
              {application.follow_up_date}
            </span>
          ) : (
            <span />
          )}
          {application.job_url && (
            <a
              href={application.job_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
            >
              Link
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}

      {/* Accessible status switcher for keyboard & mobile users */}
      {!isOverlay && onStatusChange && (
        <div className="mt-2.5">
          <label htmlFor={`card-status-${application.id}`} className="sr-only">
            Change status for {application.company}
          </label>
          <select
            id={`card-status-${application.id}`}
            value={application.status}
            onChange={(e) => onStatusChange(application.id, e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
          >
            {APPLICATION_STATUSES.map((st) => (
              <option key={st.value} value={st.value}>
                Move to: {st.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
