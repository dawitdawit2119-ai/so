"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button, ErrorNote, Input } from "@/components/ui";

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
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-indigo-700">SeraDesk</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">
          {mode === "login"
            ? "Sign in to your workspace"
            : "Set up the first administrator account"}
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
          <Button className="w-full py-2" onClick={submit} disabled={busy}>
            {busy ? "Working…" : mode === "login" ? "Sign in" : "Create workspace admin"}
          </Button>
          <button
            className="w-full text-center text-xs text-slate-500 hover:text-indigo-600"
            onClick={() => setMode(mode === "login" ? "bootstrap" : "login")}
          >
            {mode === "login"
              ? "First time here? Set up the workspace"
              : "Already set up? Sign in instead"}
          </button>
        </div>
      </div>
    </div>
  );
}
