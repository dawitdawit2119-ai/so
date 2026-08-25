"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

export function Card({ title, actions, children }: { title?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-outline bg-white">
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 px-6 pb-1 pt-5">
          <h2 className="text-base font-medium text-ink">{title}</h2>
          <div className="flex items-center gap-2">{actions}</div>
        </header>
      )}
      <div className="p-6 pt-4">{children}</div>
    </section>
  );
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "ghost" }) {
  const styles = {
    primary:
      "bg-primary-600 text-white hover:bg-primary-700 hover:shadow-card active:bg-primary-800 disabled:bg-primary-200",
    secondary:
      "border border-outline bg-white text-primary-700 hover:bg-primary-50 active:bg-primary-100",
    danger: "bg-gred text-white hover:brightness-95 disabled:opacity-50",
    ghost: "text-ink-soft hover:bg-black/[.06] active:bg-black/[.1]",
  }[variant];
  return (
    <button
      className={`inline-flex h-9 items-center justify-center rounded-full px-5 text-sm font-medium tracking-[.015em] transition-all disabled:cursor-not-allowed ${styles} ${className}`}
      {...props}
    />
  );
}

export function Input({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1.5 block text-xs font-medium text-ink-soft">{label}</span>}
      <input
        className="h-10 w-full rounded-lg border border-outline bg-white px-3.5 text-sm text-ink outline-none transition-shadow placeholder:text-slate-400 hover:border-slate-400 focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20"
        {...props}
      />
    </label>
  );
}

export function TextArea({ label, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1.5 block text-xs font-medium text-ink-soft">{label}</span>}
      <textarea
        className="w-full rounded-lg border border-outline bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-shadow placeholder:text-slate-400 hover:border-slate-400 focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20"
        rows={4}
        {...props}
      />
    </label>
  );
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-slate-100 text-ink-soft",
  SUBMITTED: "bg-amber-50 text-amber-900",
  APPROVED: "bg-green-50 text-ggreen",
  DISPATCHED: "bg-primary-50 text-primary-800",
  RETURNED_FOR_ADJUSTMENT: "bg-orange-50 text-orange-800",
  REJECTED: "bg-red-50 text-gred",
  PENDING: "bg-amber-50 text-amber-900",
  SEEN: "bg-sky-50 text-sky-800",
  ACCEPTED: "bg-green-50 text-ggreen",
  CONFIRMED: "bg-green-50 text-ggreen",
  CANCELLED: "bg-slate-100 text-slate-500",
  ACTIVE: "bg-green-50 text-ggreen",
  IN_REVIEW: "bg-sky-50 text-sky-800",
  RESOLVED: "bg-green-50 text-ggreen",
  DISMISSED: "bg-slate-100 text-slate-500",
  DEBARRED: "bg-red-50 text-gred",
  ENDED: "bg-slate-100 text-slate-500",
  UPLOADED: "bg-green-50 text-ggreen",
  PENDING_UPLOAD: "bg-amber-50 text-amber-900",
};

export function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] ?? "bg-slate-100 text-ink-soft";
  return (
    <span
      className={`inline-flex h-6 items-center rounded-lg px-2.5 text-[11px] font-medium uppercase tracking-wide ${color}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const bodyRef = useRef<HTMLDivElement>(null);

  // Focus the first field so the keyboard flow starts immediately; Escape closes.
  useEffect(() => {
    const first = bodyRef.current?.querySelector<HTMLElement>("input, textarea, select");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-[28px] bg-white shadow-raised">
        <header className="flex items-center justify-between px-6 pb-2 pt-6">
          <h3 className="text-lg text-ink">{title}</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-black/[.06]"
          >
            <X size={18} />
          </button>
        </header>
        <div ref={bodyRef} className="max-h-[70vh] overflow-y-auto px-6 pb-6 pt-2">
          {children}
        </div>
      </div>
    </div>
  );
}

/** Google-style confirmation dialog for destructive actions. */
export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  danger = true,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-ink-soft">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant={danger ? "danger" : "primary"}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

/** Shimmering placeholder rows shown while a list loads. */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-3 py-2">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-3.5 w-64 rounded bg-slate-200" style={{ width: 180 + ((index * 67) % 160) }} />
            <div className="h-2.5 w-40 rounded bg-slate-100" />
          </div>
          <div className="h-6 w-20 rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-sm text-gred">
      {message}
    </p>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="py-10 text-center text-sm text-slate-400">{message}</p>;
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-[22px] font-normal text-ink">{children}</h1>;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

/** "3m ago" / "2h ago" / "5d ago" — hover shows the exact timestamp via title. */
export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "—";
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 86400 * 7) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function TimeAgo({ iso }: { iso: string | null | undefined }) {
  return (
    <span title={iso ? new Date(iso).toLocaleString() : undefined}>{timeAgo(iso)}</span>
  );
}
