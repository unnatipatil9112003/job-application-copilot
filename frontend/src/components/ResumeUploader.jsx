import { useRef, useState } from "react";
import { FileUp, Plus } from "lucide-react";
import { useToast } from "../context/ToastContext";

export function ResumeUploader({ onSaveResume }) {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [title, setTitle] = useState("");
  const [rawText, setRawText] = useState("");
  const [isMaster, setIsMaster] = useState(true);
  const [selectedFileName, setSelectedFileName] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["txt", "md", "pdf", "docx"].includes(ext || "")) {
      toast.error("Please select a PDF, DOCX, TXT, or MD file.");
      return;
    }

    setSelectedFileName(file.name);
    if (!title) {
      setTitle(file.name.replace(/\.[^.]+$/, ""));
    }

    if (ext === "txt" || ext === "md") {
      const content = await file.text();
      setRawText(content);
      toast.success(`Loaded text from ${file.name}`);
    } else {
      toast.info(
        `Selected ${file.name}. Paste your resume text below to review it now (server-side PDF/DOCX extraction arrives in Phase 4).`
      );
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !rawText.trim()) {
      toast.error("Please provide both a resume title and resume text.");
      return;
    }
    onSaveResume({
      title: title.trim(),
      raw_text: rawText.trim(),
      is_master: isMaster,
      fileName: selectedFileName || null,
    });
    setTitle("");
    setRawText("");
    setSelectedFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <h2 className="font-display text-base font-bold text-slate-900">
        Add or Upload Resume
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Upload a text/markdown file directly or select a PDF/DOCX and paste its content for review.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="resume-title" className="block text-xs font-semibold text-slate-700">
            Resume Version Title *
          </label>
          <input
            id="resume-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Full-Stack Master Resume"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Select File (Optional)
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.pdf,.docx"
              onChange={handleFileChange}
              className="hidden"
              id="resume-file-input"
            />
            <label
              htmlFor="resume-file-input"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <FileUp className="h-4 w-4 text-indigo-600" />
              {selectedFileName || "Choose PDF / DOCX / TXT"}
            </label>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="resume-text" className="block text-xs font-semibold text-slate-700">
          Resume Text (Editable) *
        </label>
        <textarea
          id="resume-text"
          rows={7}
          required
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Paste your skills, projects, education, and experience bullets..."
          className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={isMaster}
            onChange={(e) => setIsMaster(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Set as master resume
        </label>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Save Resume
        </button>
      </div>
    </form>
  );
}
