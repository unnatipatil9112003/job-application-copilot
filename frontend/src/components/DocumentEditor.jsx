import { useEffect, useState } from "react";
import { Check, Copy, FileEdit, Sparkles } from "lucide-react";
import { useToast } from "../context/ToastContext";

const DOC_TABS = [
  { key: "cover_letter", label: "Cover Letter" },
  { key: "recruiter_email", label: "Recruiter Outreach" },
  { key: "followup_email", label: "Follow-Up Email" },
  { key: "bullet_suggestions", label: "Tailored Bullets" },
];

function buildStarterTemplate(docType, application, userName) {
  const company = application?.company || "[Company]";
  const role = application?.role_title || "[Role Title]";
  const sender = userName || "Applicant";

  if (docType === "cover_letter") {
    return `Dear Hiring Team at ${company},\n\nI am writing to express my interest in the ${role} position. Through my hands-on projects in full-stack web development, I have built reliable APIs, clean user interfaces, and automated test suites.\n\nI would welcome the opportunity to contribute to ${company}'s engineering team.\n\nBest regards,\n${sender}`;
  }
  if (docType === "recruiter_email") {
    return `Subject: Application for ${role} — ${sender}\n\nHi [Recruiter Name],\n\nI recently applied for the ${role} opening at ${company}. My experience aligns closely with the core technical requirements in the job description, and I have attached my tailored resume for your review.\n\nWould you be open to a quick 10-minute chat this week?\n\nThanks,\n${sender}`;
  }
  if (docType === "followup_email") {
    return `Subject: Following up on ${role} application — ${sender}\n\nHi [Recruiter Name],\n\nI hope your week is going well. I wanted to follow up on my application for the ${role} role at ${company} submitted on ${application?.applied_date || "[date]"}.\n\nI remain very excited about the team and would love to share any additional details needed.\n\nBest,\n${sender}`;
  }
  return `• Built and tested core features aligned with ${company}'s ${role} requirements using verified project experience.\n• Improved API reliability and UI responsiveness with measurable benchmarks.`;
}

export function DocumentEditor({ application, userName }) {
  const toast = useToast();
  const [activeDoc, setActiveDoc] = useState("cover_letter");
  const [copied, setCopied] = useState(false);

  const storageKey = `copilot_docs_app_${application?.id}`;
  const [drafts, setDrafts] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(drafts));
    } catch {
      // Ignore storage quota issues
    }
  }, [drafts, storageKey]);

  const currentText = drafts[activeDoc] ?? "";

  const handleInsertTemplate = () => {
    const template = buildStarterTemplate(activeDoc, application, userName);
    setDrafts((prev) => ({ ...prev, [activeDoc]: template }));
    toast.info("Starter template inserted — customize it with your real metrics.");
  };

  const handleCopy = async () => {
    if (!currentText.trim()) return;
    try {
      await navigator.clipboard.writeText(currentText);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Clipboard copy blocked by browser.");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <FileEdit className="h-4 w-4 text-indigo-600" />
          <h2 className="font-display text-base font-bold text-slate-900">
            Document Workspace
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DOC_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveDoc(tab.key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                activeDoc === tab.key
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          Human-in-the-loop editor: drafts are editable and saved locally (Phase 5 connects Gemini generation).
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleInsertTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Insert Starter Draft
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!currentText.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      <textarea
        rows={11}
        value={currentText}
        onChange={(e) =>
          setDrafts((prev) => ({ ...prev, [activeDoc]: e.target.value }))
        }
        placeholder="Click 'Insert Starter Draft' or write your tailored content here..."
        className="mt-3 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
      />
    </div>
  );
}
