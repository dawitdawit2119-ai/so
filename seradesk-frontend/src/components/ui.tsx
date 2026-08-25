"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

export function Card({ title, actions, children }: { title?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-outline bg-white shadow-card">
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>
          <div className="flex items-center gap-2">{actions}</div>
        </header>
      )}
      <div className="p-5">{children}</div>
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
      "bg-primary-600 text-white shadow-sm hover:bg-primary-500 active:bg-primary-700 disabled:bg-primary-300",
    secondary:
      "border border-outline bg-white text-ink shadow-sm hover:bg-slate-50 hover:border-slate-300 active:bg-slate-100",
    danger: "bg-gred text-white shadow-sm hover:brightness-110 disabled:opacity-50",
    ghost: "text-ink-soft hover:bg-slate-100 hover:text-ink active:bg-slate-200",
  }[variant];
  return (
    <button
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition-all duration-150 disabled:cursor-not-allowed ${styles} ${className}`}
      {...props}
    />
  );
}

export function Input({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1.5 block text-[13px] font-medium text-ink">{label}</span>}
      <input
        className="h-10 w-full rounded-lg border border-outline bg-white px-3 text-sm text-ink shadow-sm outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary-500 focus:shadow-glow"
        {...props}
      />
    </label>
  );
}

export function TextArea({ label, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1.5 block text-[13px] font-medium text-ink">{label}</span>}
      <textarea
        className="w-full rounded-lg border border-outline bg-white px-3 py-2.5 text-sm text-ink shadow-sm outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary-500 focus:shadow-glow"
        rows={4}
        {...props}
      />
    </label>
  );
}

export function Select({
  label,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1.5 block text-[13px] font-medium text-ink">{label}</span>}
      <select
        className="h-10 w-full rounded-lg border border-outline bg-white px-3 text-sm text-ink shadow-sm outline-none transition-all hover:border-slate-300 focus:border-primary-500 focus:shadow-glow"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

/** iOS-style segmented control: slate track, white raised active segment. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="flex rounded-lg bg-slate-100 p-0.5">
      {options.map((option) => (
        <button
          key={option}
          onClick={() => onChange(option)}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
            value === option
              ? "bg-white text-ink shadow-sm"
              : "text-ink-soft hover:text-ink"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

/** Status rendered the modern way: a colored dot + label, no loud pill. */
const STATUS_DOTS: Record<string, string> = {
  DRAFT: "bg-slate-400",
  SUBMITTED: "bg-amber-500",
  APPROVED: "bg-emerald-500",
  DISPATCHED: "bg-primary-500",
  RETURNED_FOR_ADJUSTMENT: "bg-orange-500",
  REJECTED: "bg-rose-500",
  PENDING: "bg-amber-500",
  SEEN: "bg-sky-500",
  ACCEPTED: "bg-emerald-500",
  ACTIVE: "bg-emerald-500",
  ENDED: "bg-slate-300",
  DEBARRED: "bg-rose-500",
  UPLOADED: "bg-emerald-500",
  PENDING_UPLOAD: "bg-amber-500",
  ARCHIVED: "bg-slate-300",
};

export function StatusBadge({ status }: { status: string }) {
  const dot = STATUS_DOTS[status] ?? "bg-slate-400";
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-outline bg-white px-2 py-0.5 text-[11px] font-medium text-ink-soft">
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-outline bg-white shadow-raised">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h3>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-slate-100 hover:text-ink"
          >
            <X size={16} />
          </button>
        </header>
        <div ref={bodyRef} className="max-h-[70vh] overflow-y-auto p-5">
          {children}
        </div>
      </div>
    </div>
  );
}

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
      <p className="text-sm leading-6 text-ink-soft">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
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

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-4 py-1">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-3.5 rounded-md bg-slate-200/80" style={{ width: 180 + ((index * 67) % 160) }} />
            <div className="h-2.5 w-40 rounded-md bg-slate-100" />
          </div>
          <div className="h-5 w-20 rounded-md bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="rounded-lg border border-rose-200/70 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
      {message}
    </p>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="py-12 text-center text-sm text-slate-400">{message}</p>;
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-2xl font-semibold tracking-tight text-ink">{children}</h1>;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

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
  return <span title={iso ? new Date(iso).toLocaleString() : undefined}>{timeAgo(iso)}</span>;
}
