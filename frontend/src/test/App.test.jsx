import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";

function renderApp(initialRoute = "/") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[initialRoute]}>
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

describe("Frontend core flows", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("renders the landing page for guests", async () => {
    renderApp("/");
    expect(
      await screen.findByText(/Tailor every application in/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Get started/i })).toBeInTheDocument();
  });

  it("redirects unauthenticated users from protected dashboard to login", async () => {
    renderApp("/dashboard");
    expect(
      await screen.findByRole("heading", { name: /Sign in to your workspace/i })
    ).toBeInTheDocument();
  });

  it("logs in, loads Kanban board, and moves card status via dropdown", async () => {
    const user = userEvent.setup();
    const mockApps = [
      {
        id: 101,
        company: "Razorpay",
        role_title: "Backend Engineer",
        location: "Bengaluru",
        source: "linkedin",
        status: "saved",
        applied_date: null,
        follow_up_date: "2026-12-20",
        job_url: "",
      },
    ];

    globalThis.fetch = vi.fn(async (url, options = {}) => {
      const target = String(url);
      if (target.endsWith("/auth/login/")) {
        return new Response(
          JSON.stringify({
            access: "fake-access",
            refresh: "fake-refresh",
            user: { id: 1, email: "priya@example.com", name: "Priya Sharma" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (target.includes("/applications/101/status/") && options.method === "PATCH") {
        mockApps[0] = { ...mockApps[0], status: "applied", applied_date: "2026-12-12" };
        return new Response(JSON.stringify({ ...mockApps[0], status_history: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (target.includes("/applications/")) {
        return new Response(
          JSON.stringify({ count: mockApps.length, results: mockApps }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ status: "ok" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderApp("/login");

    await user.type(screen.getByLabelText(/Email address/i), "priya@example.com");
    await user.type(screen.getByLabelText(/Password/i), "StrongPassword123!");
    await user.click(screen.getByRole("button", { name: /Sign in/i }));

    expect(
      await screen.findByRole("heading", { name: /Welcome back, Priya/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /Applications/i }));

    expect(
      await screen.findByRole("heading", { name: /Applications Pipeline/i })
    ).toBeInTheDocument();
    expect(await screen.findByText("Razorpay")).toBeInTheDocument();

    const statusSelect = screen.getByLabelText(/Change status for Razorpay/i);
    await user.selectOptions(statusSelect, "applied");

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/applications/101/status/"),
        expect.objectContaining({ method: "PATCH" })
      );
    });
  });

  it("creates a new application via modal form", async () => {
    const user = userEvent.setup();
    localStorage.setItem("copilot_access_token", "fake-access");
    localStorage.setItem("copilot_refresh_token", "fake-refresh");

    const apps = [];
    globalThis.fetch = vi.fn(async (url, options = {}) => {
      const target = String(url);
      if (target.endsWith("/auth/me/")) {
        return new Response(
          JSON.stringify({ id: 1, email: "priya@example.com", name: "Priya Sharma" }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (target.endsWith("/applications/") && options.method === "POST") {
        const body = JSON.parse(options.body);
        const created = { id: 202, ...body };
        apps.push(created);
        return new Response(JSON.stringify(created), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (target.includes("/applications/")) {
        return new Response(JSON.stringify({ count: apps.length, results: apps }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("{}", {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderApp("/board");

    const addBtn = await screen.findByRole("button", { name: /New Application/i });
    await user.click(addBtn);

    await user.type(screen.getByLabelText(/Company \*/i), "Zerodha");
    await user.type(screen.getByLabelText(/Role Title \*/i), "Full-Stack Developer");
    await user.click(screen.getByRole("button", { name: /Create application/i }));

    expect(await screen.findByText("Zerodha")).toBeInTheDocument();
  });
});
