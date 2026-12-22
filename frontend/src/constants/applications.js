export const APPLICATION_STATUSES = [
  {
    value: "saved",
    label: "Saved",
    description: "Bookmarked roles to tailor and apply",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    columnBg: "bg-slate-100/70",
    dotClass: "bg-slate-400",
    chartColor: "#64748b",
  },
  {
    value: "applied",
    label: "Applied",
    description: "Submitted applications awaiting reply",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    columnBg: "bg-indigo-50/40",
    dotClass: "bg-indigo-500",
    chartColor: "#4f46e5",
  },
  {
    value: "interview",
    label: "Interview",
    description: "Active screening, OA, or interview rounds",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
    columnBg: "bg-violet-50/40",
    dotClass: "bg-violet-500",
    chartColor: "#7c3aed",
  },
  {
    value: "offer",
    label: "Offer",
    description: "Offers received and under review",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    columnBg: "bg-emerald-50/40",
    dotClass: "bg-emerald-500",
    chartColor: "#059669",
  },
  {
    value: "rejected",
    label: "Rejected",
    description: "Closed roles for retrospective learning",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    columnBg: "bg-rose-50/35",
    dotClass: "bg-rose-500",
    chartColor: "#e11d48",
  },
];

export const STATUS_MAP = Object.fromEntries(
  APPLICATION_STATUSES.map((item) => [item.value, item])
);

export const APPLICATION_SOURCES = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "naukri", label: "Naukri" },
  { value: "referral", label: "Referral" },
  { value: "company_site", label: "Company Site" },
  { value: "other", label: "Other" },
];

export const SOURCE_MAP = Object.fromEntries(
  APPLICATION_SOURCES.map((item) => [item.value, item.label])
);
