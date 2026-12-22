import { useDroppable } from "@dnd-kit/core";
import { ApplicationCard } from "./ApplicationCard";

export function KanbanColumn({ statusMeta, applications, onStatusChange }) {
  const { setNodeRef, isOver } = useDroppable({
    id: statusMeta.value,
    data: { status: statusMeta.value },
  });

  return (
    <section
      ref={setNodeRef}
      aria-label={`${statusMeta.label} column`}
      className={`flex min-h-[420px] min-w-[270px] flex-1 flex-col rounded-2xl border p-3 transition ${
        isOver
          ? "border-indigo-400 bg-indigo-50/60 ring-2 ring-indigo-500/20"
          : `border-slate-200/80 ${statusMeta.columnBg}`
      }`}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${statusMeta.dotClass}`} />
          <h2 className="font-display text-sm font-bold text-slate-900">
            {statusMeta.label}
          </h2>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600 shadow-2xs ring-1 ring-slate-200/80">
          {applications.length}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        {applications.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/80 p-4 text-center text-xs text-slate-400">
            Drop application here
          </div>
        ) : (
          applications.map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>
    </section>
  );
}
