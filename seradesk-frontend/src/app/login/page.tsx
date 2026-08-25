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
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="w-full max-w-[420px] rounded-[28px] border border-outline bg-white px-10 py-12">
        <div className="mb-2 flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-lg font-bold text-white">
            S
          </span>
        </div>
        <h1 className="text-2xl font-normal text-ink">
          {mode === "login" ? "Sign in" : "Create your workspace"}
        </h1>
        <p className="mb-8 mt-2 text-sm text-ink-soft">
          {mode === "login"
            ? "to continue to SeraDesk"
            : "Set up the first administrator account"}
        </p>
        <div className="space-y-5">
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
          <div className="flex items-center justify-between pt-2">
            <button
              className="rounded-full px-2 py-1 text-sm font-medium text-primary-700 hover:bg-primary-50"
              onClick={() => setMode(mode === "login" ? "bootstrap" : "login")}
            >
              {mode === "login" ? "First time here? Set up the workspace" : "Sign in instead"}
            </button>
            <Button onClick={submit} disabled={busy}>
              {busy ? "Working…" : mode === "login" ? "Sign in" : "Create"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
