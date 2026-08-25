"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound } from "lucide-react";
import { useAuth, type ActorOption } from "@/lib/auth";
import { Button, EmptyState, ErrorNote } from "@/components/ui";

export default function SelectPositionPage() {
  const { session, ready, loadActorOptions, selectActor, logout } = useAuth();
  const router = useRouter();
  const [options, setOptions] = useState<ActorOption[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    loadActorOptions()
      .then(setOptions)
      .catch(() => setError("Could not load your positions"));
  }, [ready, session, loadActorOptions, router]);

  const choose = (option: ActorOption) => {
    selectActor(option);
    router.push("/letters");
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-[420px] rounded-[28px] border border-outline bg-white px-10 py-10">
        <h1 className="text-2xl font-normal text-ink">Choose how you act</h1>
        <p className="mb-5 mt-1 text-sm text-slate-500">
          Everything you do is recorded against the position you pick.
        </p>
        <ErrorNote message={error} />
        {options === null && !error && (
          <p className="py-6 text-center text-sm text-slate-400">Loading…</p>
        )}
        {options !== null && options.length === 0 && (
          <div className="space-y-4">
            <EmptyState message="You have no active position assignment yet. An administrator must assign you to a position." />
            <Button variant="secondary" className="w-full" onClick={logout}>
              Sign out
            </Button>
          </div>
        )}
        <div className="space-y-2">
          {options?.map((option) => (
            <button
              key={option.actorId}
              onClick={() => choose(option)}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-medium text-slate-700 hover:border-primary-400 hover:bg-primary-50"
            >
              <UserRound size={18} className="text-primary-500" />
              <span>
                {option.label}
                {option.delegated && (
                  <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    ACTING
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
