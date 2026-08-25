import type { ReactNode } from "react";
import { CalendarDays, Loader2, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/shared/common/ui/button";

export const PageShell = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
    <div className="mx-auto max-w-full">{children}</div>
  </div>
);

export const DashboardHeader = ({
  yearId,
  yearLabel,
  eyebrow,
  title,
  description,
  onRefresh,
  isRefreshing = false,
  refreshLabel = "Refresh",
  headerActions,
}: {
  yearId: string;
  yearLabel?: string;
  eyebrow: string;
  title: string;
  description: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  refreshLabel?: string;
  headerActions?: ReactNode;
}) => (
  <div className="border-b border-gray-200 bg-white px-6 py-5 dark:border-gray-800 dark:bg-gray-900">
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-4 sm:gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 tracking-wider mb-1">
            {eyebrow}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 max-w-2xl">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          {yearLabel && (
            <div className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200">
              <CalendarDays className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              <span className="font-semibold">{yearLabel}</span>
            </div>
          )}
          {onRefresh && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="h-9 gap-2 text-gray-700 dark:text-gray-200"
              data-export-exclude
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            </Button>
          )}
          {headerActions}
        </div>
      </div>
    </div>
  </div>
);

export const LoadingPanel = ({ label }: { label: string }) => (
  <div className="mx-6 my-6 flex min-h-[400px] items-center justify-center rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
    <div className="flex flex-col items-center gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-gray-600 dark:text-gray-400" />
      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</p>
    </div>
  </div>
);

export const ErrorPanel = ({ label }: { label: string }) => (
  <div className="mx-6 my-6 rounded-lg border border-red-300 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
    <p className="font-semibold text-red-900 dark:text-red-100">{label}</p>
  </div>
);

export const UnsupportedRolePanel = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <div className="mx-auto max-w-3xl rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div className="flex items-start gap-3">
      <div className="rounded-lg border border-sky-100 bg-sky-50 p-2.5 text-sky-700">
        <ShieldCheck className="h-5 w-5" />
      </div>
      <div>
        <h1 className="text-xl font-semibold text-gray-950 dark:text-white">
          {title}
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
          {description}
        </p>
      </div>
    </div>
  </div>
);

export const EmptyState = ({ label }: { label: string }) => (
  <div className="flex h-full min-h-[120px] items-center justify-center rounded-lg border border-dashed border-gray-200 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
    {label}
  </div>
);
