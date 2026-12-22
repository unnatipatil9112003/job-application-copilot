import { STATUS_MAP } from "../constants/applications";

export function StatusBadge({ status, size = "sm" }) {
  const meta = STATUS_MAP[status] || STATUS_MAP.saved;
  const padding = size === "xs" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${padding} ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}
