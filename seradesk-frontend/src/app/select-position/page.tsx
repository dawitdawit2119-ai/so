"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, UserRound } from "lucide-react";
import { useAuth, type ActorOption } from "@/lib/auth";
import { Button, EmptyState, ErrorNote, ListSkeleton } from "@/components/ui";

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
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="w-full max-w-[440px] rounded-2xl border border-outline bg-white p-8 shadow-card">
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">Choose how you act</h1>
        <p className="mb-6 mt-1.5 text-sm text-ink-soft">
          Everything you do is recorded against the position you pick.
        </p>
        <ErrorNote message={error} />
        {options === null && !error && <ListSkeleton rows={3} />}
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
              className="group flex w-full items-center gap-3 rounded-xl border border-outline px-4 py-3.5 text-left text-sm font-medium text-ink transition-all hover:border-primary-400 hover:shadow-glow"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                <UserRound size={17} />
              </span>
              <span className="flex-1">
                {option.label}
                {option.delegated && (
                  <span className="ml-2 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                    ACTING
                  </span>
                )}
              </span>
              <ChevronRight
                size={16}
                className="text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-500"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
