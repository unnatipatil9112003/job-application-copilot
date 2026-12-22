import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  KanbanSquare,
  ShieldCheck,
  Sparkles,
  Target,
  BarChart3,
} from "lucide-react";

const FEATURES = [
  {
    icon: Target,
    title: "Explainable Match Analysis",
    description:
      "Compare your master resume against every job description with a transparent score formula and clear missing-skill gaps.",
  },
  {
    icon: KanbanSquare,
    title: "Drag-and-Drop Kanban Tracker",
    description:
      "Move roles across Saved, Applied, Interview, Offer, and Rejected with automatic status history and follow-up dates.",
  },
  {
    icon: Sparkles,
    title: "Grounded Tailoring Studio",
    description:
      "Prepare tailored resume bullets, cover letters, and recruiter follow-up emails built strictly from your real experience.",
  },
  {
    icon: BarChart3,
    title: "Actionable Search Insights",
    description:
      "Track weekly momentum, response rates, and due follow-ups in one clean command center.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-slate-900">
              AI Job Application Copilot
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Get started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-indigo-50/40 to-slate-50 pb-16 pt-14 sm:pt-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Built for early-career developers &amp; job seekers
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              Tailor every application in{" "}
              <span className="text-indigo-600">5 minutes</span>, not 45.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Stop sending the same generic resume and losing track of follow-ups in messy
              spreadsheets. Store your master resume, track every role on a Kanban board,
              and pinpoint missing skills before you hit apply.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700"
              >
                Create free workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                I already have an account
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Private per-user workspace
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Full status history timeline
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Zero fabricated resume claims
              </span>
            </div>
          </div>

          {/* Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Live Pipeline Snapshot
                  </p>
                  <p className="mt-0.5 font-display text-lg font-bold text-slate-900">
                    Backend Engineer — Razorpay
                  </p>
                </div>
                <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                  Interview
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-[11px] font-medium text-slate-500">Match Est.</p>
                  <p className="mt-1 font-mono text-xl font-bold text-indigo-600">84%</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-[11px] font-medium text-slate-500">Matched</p>
                  <p className="mt-1 font-mono text-xl font-bold text-emerald-600">6</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-[11px] font-medium text-slate-500">Gaps</p>
                  <p className="mt-1 font-mono text-xl font-bold text-amber-600">2</p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <p className="text-xs font-semibold text-slate-600">
                  Skills Snapshot
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["Python", "Django", "DRF", "PostgreSQL", "JWT"].map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                    >
                      {skill}
                    </span>
                  ))}
                  {["Docker", "Redis"].map((gap) => (
                    <span
                      key={gap}
                      className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700"
                    >
                      + {gap}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Follow-up reminder:</span>{" "}
                Send recruiter note 5 days after applying.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-base font-bold text-slate-900">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
