"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  api,
  loadSession,
  saveSession,
  type AssignmentResponse,
  type DelegationResponse,
  type LoginResponse,
  type PositionResponse,
  type SessionState,
} from "./api";

export interface ActorOption {
  actorId: string;
  label: string;
  delegated: boolean;
}

interface AuthContextValue {
  session: SessionState | null;
  ready: boolean;
  login: (tenantId: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  selectActor: (actor: ActorOption | null) => void;
  loadActorOptions: () => Promise<ActorOption[]>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setSession(loadSession());
    setReady(true);
  }, []);

  const login = useCallback(
    async (tenantId: string, email: string, password: string) => {
      const result = await api.post<LoginResponse>(
        "/api/v2/identity/auth/login",
        { email, password },
        { public: true, tenantId },
      );
      const next: SessionState = {
        token: result.token,
        tenantId,
        employeeId: result.employeeId,
        sessionId: result.sessionId,
      };
      saveSession(next);
      setSession(next);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await api.post("/api/v2/identity/auth/logout");
    } catch {
      // the session may already be gone server-side; clearing locally is what matters
    }
    saveSession(null);
    setSession(null);
    router.push("/login");
  }, [router]);

  const selectActor = useCallback((actor: ActorOption | null) => {
    const current = loadSession();
    if (!current) return;
    const next: SessionState = {
      ...current,
      actorId: actor?.actorId,
      actorLabel: actor?.label,
    };
    saveSession(next);
    setSession(next);
  }, []);

  const loadActorOptions = useCallback(async (): Promise<ActorOption[]> => {
    const current = loadSession();
    if (!current) return [];
    const [assignments, delegations] = await Promise.all([
      api.get<AssignmentResponse[]>(
        `/api/v2/identity/employees/${current.employeeId}/assignments`,
      ),
      api.get<DelegationResponse[]>(
        `/api/v2/identity/delegations/delegated-to-me?employeeId=${current.employeeId}`,
      ),
    ]);
    const options: ActorOption[] = [];
    for (const assignment of assignments) {
      let label = "My position";
      try {
        const position = await api.get<PositionResponse>(
          `/api/v2/identity/positions/${assignment.positionId}`,
        );
        label = position.title;
      } catch {
        // title lookup is cosmetic only
      }
      options.push({ actorId: assignment.id, label, delegated: false });
    }
    for (const delegation of delegations) {
      if (delegation.status !== "ACTIVE") continue;
      let label = "Delegated position";
      try {
        const position = await api.get<PositionResponse>(
          `/api/v2/identity/positions/${delegation.positionId}`,
        );
        label = `${position.title} (delegated)`;
      } catch {
        // cosmetic
      }
      options.push({ actorId: delegation.id, label, delegated: true });
    }
    return options;
  }, []);

  const value = useMemo(
    () => ({ session, ready, login, logout, selectActor, loadActorOptions }),
    [session, ready, login, logout, selectActor, loadActorOptions],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
