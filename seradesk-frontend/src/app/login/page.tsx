"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckSquare, Mail, ShieldCheck } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button, ErrorNote, Input } from "@/components/ui";

const HIGHLIGHTS = [
  {
    icon: Mail,
    title: "Official letters, end to end",
    text: "Draft, approve, dispatch and archive with Ethiopian reference numbers.",
  },
  {
    icon: CheckSquare,
    title: "Approvals that keep moving",
    text: "Sequential approval flows with delegation and automatic escalation.",
  },
  {
    icon: ShieldCheck,
    title: "Every action attributed",
    text: "Work is always recorded against the position you act from.",
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "bootstrap">("login");
  const [tenantId, setTenantId] = useState("main");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      if (mode === "bootstrap") {
        await api.post(
          "/api/v2/identity/auth/bootstrap",
          { displayName, email, password },
          { public: true, tenantId },
        );
      }
      await login(tenantId, email, password);
      router.push("/select-position");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not reach the server");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-sidebar p-12 lg:flex">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(600px 400px at 85% 110%, rgba(20,184,166,.22), transparent 70%), radial-gradient(500px 350px at -10% -10%, rgba(45,212,191,.12), transparent 70%)",
          }}
        />
        <div className="relative flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 text-base font-bold text-white">
            S
          </span>
          <span className="text-xl font-semibold tracking-tight text-white">
            Sera<span className="font-normal text-slate-400">Desk</span>
          </span>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            The correspondence desk for modern institutions.
          </h2>
          <ul className="mt-10 space-y-7">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-primary-300">
                  <Icon size={17} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-100">{title}</span>
                  <span className="mt-1 block text-[13px] leading-5 text-slate-400">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-slate-500">
          Letters &amp; identity · multi-tenant · position-based access
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center bg-surface p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 text-lg font-bold text-white">
              S
            </span>
          </div>
          <h1 className="text-[26px] font-semibold tracking-tight text-ink">
            {mode === "login" ? "Welcome back" : "Create your workspace"}
          </h1>
          <p className="mb-8 mt-1.5 text-sm text-ink-soft">
            {mode === "login"
              ? "Sign in to continue to SeraDesk."
              : "Set up the first administrator account."}
          </p>
          <div className="space-y-4">
            <Input
              label="Workspace (tenant)"
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
            />
            {mode === "bootstrap" && (
              <Input
                label="Your name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            )}
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
            <ErrorNote message={error} />
            <Button className="w-full !h-10" onClick={submit} disabled={busy}>
              {busy ? "Working…" : mode === "login" ? "Sign in" : "Create"}
            </Button>
            <button
              className="w-full pt-1 text-center text-[13px] font-medium text-primary-700 hover:text-primary-600 hover:underline"
              onClick={() => setMode(mode === "login" ? "bootstrap" : "login")}
            >
              {mode === "login" ? "First time here? Set up the workspace" : "Sign in instead"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
