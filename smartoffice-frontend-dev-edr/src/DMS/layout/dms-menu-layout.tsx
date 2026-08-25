import * as React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  getMyDocumentsSummary,
  getMyActivityReport,
  getMyUserSizeLimit,
} from "../api/dms.api";
import { ScrollArea } from "@/shared/common/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/shared/common/ui/sheet";
import { createPortal } from "react-dom";
import { useDmsTheme } from "./DmsThemeProvider";
import { fireQuickAction } from "../hooks/useQuickActions";
import {
  Home,
  Folder,
  Users,
  Star,
  Clock,
  Trash2,
  Upload,
  Share2,
  Activity,
  Settings,
  HelpCircle,
  FileText,
  ScanText,
  ChevronRight,
  ChevronDown,
  Plus,
  Menu,
  Database,
  File,
  Bell,
  BarChart3,
  FolderPlus,
} from "lucide-react";
import { useUnseenNotificationCount } from "@/DMS/hooks/notifications/useNotifications";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/common/ui/popover";
import { ExcelIcon, PowerPointIcon, WordIcon } from "../lib/icons";

interface DmsMenuLayoutProps {
  collapsed?: boolean;
  onUploadClick?: () => void;
  onNewFolderClick?: () => void;
  onNewDocClick?: () => void;
  onShareCenterClick?: () => void;
  onMobileNavigate?: () => void;

  mobileVariant?: "header" | "drawer" | "none";

  counts?: Partial<
    Record<
      | "library"
      | "shared"
      | "favorites"
      | "recent"
      | "trash"
      | "activity"
      | "sharedLinks"
      | "teamSpaces"
      | "ocr",
      number
    >
  >;

  departments?: Array<{ id: string; name: string; count?: number }>;
  tags?: Array<{
    id: string;
    name: string;
    colorClass?: string;
    count?: number;
  }>;
}

type NavItem = {
  key: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  count?: number | null;
};

function formatBytes(n?: number) {
  const v = Number(n ?? 0);
  if (!Number.isFinite(v) || v <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let idx = 0;
  let x = v;
  while (x >= 1024 && idx < units.length - 1) {
    x /= 1024;
    idx++;
  }
  const out = idx === 0 ? `${Math.round(x)}` : `${x.toFixed(1)}`;
  return `${out} ${units[idx]}`;
}

function clampPct(p: number) {
  if (!Number.isFinite(p)) return 0;
  return Math.max(0, Math.min(100, p));
}
function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function startDmsTour() {
  try {
    window.dispatchEvent(
      new CustomEvent("dms:tour:start", { detail: { reset: false } }),
    );
    window.__dmsStartTour?.();
  } catch {
    console.log("error");
  }
}

function StatPill({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-md border border-dms-border bg-dms-surface px-3 py-2">
      <div className="text-[11px] font-semibold tracking-wide text-dms-text-secondary uppercase">
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold text-dms-text">
        {value}
      </div>
    </div>
  );
}

function OneDrivePillNavRow({
  item,
  collapsed,
  onItemClick,
  forceActive,
  dataTour,
}: {
  item: NavItem;
  collapsed: boolean;
  onItemClick?: () => void;
  forceActive?: boolean;
  dataTour?: string;
}) {
  const { classes } = useDmsTheme();

  return (
    <NavLink
      to={item.href}
      onClick={onItemClick}
      title={collapsed ? item.label : undefined}
      end={false}
      data-tour={dataTour}
      className={({ isActive }) => {
        const base =
          "group relative flex items-center gap-3 rounded-md transition-colors select-none";
        const pad = collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5";

        const active = [
          classes.activeBg,
          classes.activeText,
          "font-medium",
          "before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1 before:rounded-r",
          classes.activeIndicator,
        ].join(" ");

        const idle = [
          "text-dms-text-strong",
          classes.hover,
          "hover:text-dms-text hover:text-dms-text",
        ].join(" ");

        const finalActive = forceActive || isActive;
        return `${base} ${pad} ${finalActive ? active : idle}`;
      }}
    >
      <div className="flex-shrink-0">
        {React.isValidElement(item.icon) &&
          React.cloneElement(
            item.icon as React.ReactElement<{ className?: string }>,
            {
              className:
                "h-[18px] w-[18px] text-dms-text-secondary group-hover:text-dms-text-strong group-hover:text-dms-text-strong",
            },
          )}
      </div>

      {!collapsed && (
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <span className="truncate text-sm">{item.label}</span>

          {item.count !== null && item.count !== undefined && (
            <span
              className={[
                "ml-2 rounded-full px-2 py-0.5 text-[11px]",
                classes.badgeBg,
                classes.badgeText,
              ].join(" ")}
            >
              {item.count > 99 ? "99+" : item.count}
            </span>
          )}
        </div>
      )}
    </NavLink>
  );
}

function SectionTitle({
  title,
  collapsed,
}: {
  title: string;
  collapsed: boolean;
}) {
  const { classes } = useDmsTheme();
  if (collapsed) return null;

  return (
    <div className="mt-5 mb-2 px-3">
      <div className="flex items-center gap-2">
        <span
          className={`text-[11px] font-semibold tracking-wider uppercase ${classes.textMuted}`}
        >
          {title}
        </span>
        <span className={`h-px flex-1 bg-dms-surface-secondary`} />
      </div>
    </div>
  );
}

function StorageCard() {
  const { t } = useTranslation();
  const { classes } = useDmsTheme();

  const [sizeLimit, setSizeLimit] = React.useState<Awaited<
    ReturnType<typeof getMyUserSizeLimit>
  > | null>(null);

  const [summary, setSummary] = React.useState<Awaited<
    ReturnType<typeof getMyDocumentsSummary>
  > | null>(null);

  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setError(null);

        const [summaryData, sizeData] = await Promise.all([
          getMyDocumentsSummary(),
          getMyUserSizeLimit(),
        ]);

        if (!alive) return;
        setSummary(summaryData);
        setSizeLimit(sizeData);
      } catch (e: unknown) {
        if (!alive) return;
        const message =
          e instanceof Error ? e.message : t("dms.menu.failedToLoadStorage");
        setError(message);
        setSummary(null);
        setSizeLimit(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const usedBytes =
    sizeLimit?.storageUsedBytes ??
    summary?.totalStorageUsed?.storageUsedBytes ??
    0;

  const limitBytes =
    sizeLimit?.storageLimitBytes ??
    summary?.totalStorageUsed?.storageLimitBytes ??
    0;

  const pct = limitBytes > 0 ? clampPct((usedBytes / limitBytes) * 100) : 0;

  const storageLabel =
    limitBytes > 0
      ? `${formatBytes(usedBytes)} / ${formatBytes(limitBytes)}`
      : `${formatBytes(usedBytes)} / —`;

  const available =
    limitBytes > 0
      ? t("dms.menu.available", {
          size: formatBytes(Math.max(0, limitBytes - usedBytes)),
        })
      : t("dms.menu.storageLimitNotSet");

  return (
    <div
      className={`relative rounded-md p-3 ${classes.panelBorder} ${classes.panel}`}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className={`text-xs ${classes.textMuted}`}>{storageLabel}</span>
        <span
          className={`text-xs font-semibold text-dms-text-strong`}
        >
          {limitBytes > 0 ? `${Math.round(pct)}%` : "—"}
        </span>
      </div>

      <div className="h-1.5 w-full rounded-full bg-dms-surface-secondary overflow-hidden">
        <div
          className="h-1.5 bg-dms-accent"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between">
        <span className={`text-xs ${classes.textMuted}`}>
          {error ? error : available}
        </span>
      </div>

      {createPortal(<></>, document.body)}
    </div>
  );
}

function OneDriveActionButton({
  collapsed,
  label,
  icon,
  onClick,
  primary,
  ...rest
}: {
  collapsed: boolean;
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  primary?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { classes } = useDmsTheme();

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={label}
        {...rest}
        className={[
          "flex h-10 w-10 items-center justify-center rounded-md border transition-colors",
          primary
            ? "border-dms-accent bg-dms-accent text-white hover:bg-dms-accent-hover"
            : "border-dms-border bg-dms-surface text-dms-text-strong hover:bg-dms-hover",
          rest.className ?? "",
        ].join(" ")}
      >
        {React.isValidElement(icon) &&
          React.cloneElement(
            icon as React.ReactElement<{ className?: string }>,
            {
              className: "h-4 w-4",
            },
          )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      {...rest}
      className={[
        "flex w-full items-center gap-3 rounded-md border px-4 py-3 text-sm font-medium transition-colors",
        primary
          ? "border-dms-accent bg-dms-accent text-white hover:bg-dms-accent-hover border-dms-accent bg-dms-accent hover:bg-dms-accent-hover shadow-sm"
          : `border-dms-border bg-dms-surface text-dms-text-strong ${classes.hover}`,
        rest.className ?? "",
      ].join(" ")}
    >
      <span className="flex-shrink-0">
        {React.isValidElement(icon) &&
          React.cloneElement(
            icon as React.ReactElement<{ className?: string }>,
            {
              className: "h-4 w-4",
            },
          )}
      </span>

      <span className="truncate flex-1 text-left">{label}</span>
      {!primary && (
        <ChevronRight className="ml-auto h-4 w-4 flex-shrink-0 text-dms-text-disabled" />
      )}
    </button>
  );
}

function NewMenuRow({
  label,
  icon,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm text-dms-text-strong transition-colors hover:bg-dms-hover text-dms-text hover:bg-dms-hover"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center">
        {icon}
      </span>
      <span className="truncate font-medium">{label}</span>
    </button>
  );
}

function NewActionsMenu({
  collapsed,
  onUpload,
  onNewFolder,
  onNewDoc,
  onNewExcel,
  onNewPowerPoint,
  onDone,
  dataTour,
  uploadDataTour,
}: {
  collapsed: boolean;
  onUpload: () => void;
  onNewFolder: () => void;
  onNewDoc: () => void;
  onNewExcel: () => void;
  onNewPowerPoint: () => void;
  onDone?: () => void;
  dataTour?: string;
  uploadDataTour?: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);

  const run = (fn: () => void) => {
    setOpen(false);
    onDone?.();
    fn();
  };

  return (
    <div className={collapsed ? "space-y-2" : "space-y-2"}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          {collapsed ? (
            <button
              type="button"
              title={t("dms.menu.new")}
              data-tour={dataTour}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-dms-accent bg-dms-accent text-white shadow-sm transition-colors hover:bg-dms-accent-hover"
            >
              <Plus className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              data-tour={dataTour}
              className="flex w-full items-center gap-3 rounded-full border border-dms-accent bg-dms-accent px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-dms-accent-hover border-dms-accent bg-dms-accent hover:bg-dms-accent-hover"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="flex-1 truncate text-left">
                {t("dms.menu.new")}
              </span>
            </button>
          )}
        </PopoverTrigger>

        <PopoverContent
          side="bottom"
          align="start"
          sideOffset={8}
          className="w-[min(92vw,17rem)] rounded-2xl border border-dms-border bg-dms-surface p-2 shadow-xl border-dms-border bg-dms-bg"
        >
          <NewMenuRow
            label={t("dms.menu.newFolder")}
            icon={
              <FolderPlus className="h-5 w-5 text-dms-accent" />
            }
            onClick={() => run(onNewFolder)}
          />

          <div className="my-1.5 h-px bg-dms-surface-secondary" />

          <NewMenuRow
            label={t("dms.menu.newDocument")}
            icon={<WordIcon className="h-5 w-5" />}
            onClick={() => run(onNewDoc)}
          />
          <NewMenuRow
            label={t("dms.menu.newExcel")}
            icon={<ExcelIcon className="h-5 w-5" />}
            onClick={() => run(onNewExcel)}
          />
          <NewMenuRow
            label={t("dms.menu.newPowerPoint")}
            icon={<PowerPointIcon className="h-5 w-5" />}
            onClick={() => run(onNewPowerPoint)}
          />
        </PopoverContent>
      </Popover>

      {collapsed ? (
        <button
          type="button"
          title={t("dms.menu.upload")}
          data-tour={uploadDataTour}
          onClick={() => {
            onDone?.();
            onUpload();
          }}
          className="flex h-10 w-10 items-center justify-center rounded-md border border-dms-border bg-dms-surface text-dms-text-strong transition-colors hover:bg-dms-surface-secondary border-dms-border bg-dms-surface text-dms-text hover:bg-dms-hover"
        >
          <Upload className="h-4 w-4" />
        </button>
      ) : (
        <OneDriveActionButton
          collapsed={false}
          label={t("dms.menu.upload")}
          icon={<Upload />}
          onClick={() => {
            onDone?.();
            onUpload();
          }}
          data-tour={uploadDataTour}
        />
      )}
    </div>
  );
}

function NavGroupAccordion({
  groupKey,
  title,
  collapsed,
  icon,
  items,
  openKey,
  setOpenKey,
  defaultOpen = false,
  onItemClick,
  dataTour,
}: {
  groupKey: string;
  title: string;
  collapsed: boolean;
  icon: React.ReactNode;
  items: NavItem[];
  openKey: string | null;
  setOpenKey: (k: string | null) => void;
  defaultOpen?: boolean;
  onItemClick?: () => void;
  dataTour?: string;
}) {
  const { classes } = useDmsTheme();

  React.useEffect(() => {
    if (collapsed && openKey === groupKey) setOpenKey(null);
  }, [collapsed, openKey, groupKey, setOpenKey]);

  React.useEffect(() => {
    if (defaultOpen && openKey === null) setOpenKey(groupKey);
  }, [defaultOpen, openKey, groupKey, setOpenKey]);

  const isOpen = openKey === groupKey;

  if (collapsed) {
    return (
      <div className="space-y-1">
        {items.map((item) => (
          <OneDrivePillNavRow
            key={item.key}
            item={item}
            collapsed={true}
            onItemClick={onItemClick}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        data-tour={dataTour}
        onClick={() => setOpenKey(isOpen ? null : groupKey)}
        className={[
          "group flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors",
          "text-dms-text-strong",
          classes.hover,
        ].join(" ")}
      >
        <span className="flex-shrink-0">
          {React.isValidElement(icon) &&
            React.cloneElement(
              icon as React.ReactElement<{ className?: string }>,
              {
                className:
                  "h-[18px] w-[18px] text-dms-text-secondary group-hover:text-dms-text-strong group-hover:text-dms-text-strong",
              },
            )}
        </span>

        <span className="flex-1 truncate font-medium">{title}</span>

        <ChevronDown
          className={[
            "h-4 w-4 text-dms-text-disabled transition-transform",
            isOpen ? "rotate-180" : "",
          ].join(" ")}
        />
      </button>

      <div
        className={[
          "overflow-hidden transition-[max-height] duration-200",
          isOpen ? "max-h-96" : "max-h-0",
        ].join(" ")}
      >
        <div className="mt-1 space-y-1 pl-3">
          {items.map((item) => (
            <OneDrivePillNavRow
              key={item.key}
              item={item}
              collapsed={false}
              onItemClick={onItemClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DmsMenuLayout({
  collapsed = false,
  onUploadClick,
  onNewFolderClick,
  onNewDocClick,
  onShareCenterClick,
  onMobileNavigate,
  counts,
  departments,
  tags,
  mobileVariant = "header",
}: DmsMenuLayoutProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { unseenCount } = useUnseenNotificationCount();
  const isBrowseRoute = location.pathname.startsWith("/dms/browse");
  const { classes } = useDmsTheme();
  const [isMobileViewport, setIsMobileViewport] = React.useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 767px)").matches
      : false,
  );

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const query = window.matchMedia("(max-width: 767px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);

    setIsMobileViewport(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const exposeTourTargets =
    mobileVariant === "none"
      ? !isMobileViewport
      : mobileVariant === "drawer" || mobileVariant === "header"
        ? isMobileViewport
        : true;
  const tourTarget = React.useCallback(
    (name: string) => (exposeTourTargets ? name : undefined),
    [exposeTourTargets],
  );

  const goDocs = React.useCallback(
    () => navigate("/dms/documents"),
    [navigate],
  );
  const goNewDoc = React.useCallback(
    () => navigate("/dms/documents/new"),
    [navigate],
  );
  const goNewExcel = React.useCallback(
    () => navigate("/dms/documents/new?type=xls"),
    [navigate],
  );
  const goNewPowerPoint = React.useCallback(
    () => navigate("/dms/documents/new?type=ppt"),
    [navigate],
  );

  const [apiCounts, setApiCounts] = React.useState<
    Partial<
      Record<
        "library" | "favorites" | "trash" | "shared" | "ocr" | "myShares",
        number
      >
    >
  >({});
  const c = { ...apiCounts, ...(counts ?? {}) };

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await getMyActivityReport();
        if (!alive) return;
        setApiCounts({
          library: r.initiatedCount,
          favorites: r.favoriteCount,
          trash: r.archivedCount,
          shared: r.collaboratorCount,
          myShares: r.mySharesCount,
        });
      } catch {
        // ignore
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [desktopOpenGroup, setDesktopOpenGroup] = React.useState<string | null>(
    null,
  );

  const notificationsItem: NavItem = React.useMemo(
    () => ({
      key: "notifications",
      label: t("dms.menu.notifications", "Notifications"),
      href: "/dms/notifications",
      icon: <Bell />,
      count: unseenCount > 0 ? unseenCount : null,
    }),
    [t, unseenCount],
  );

  const primaryItems: NavItem[] = React.useMemo(
    () => [
      {
        key: "dashboard",
        label: t("dms.menu.home"),
        href: "/dms/dashboard",
        icon: <Home />,
      },
      {
        key: "library",
        label: t("dms.menu.myFiles"),
        href: "/dms/documents",
        icon: <Folder />,
        count: c.library ?? 245,
      },
      {
        key: "recent",
        label: t("dms.menu.recent"),
        href: "/dms/recent",
        icon: <Clock />,
      },
      {
        key: "favorites",
        label: t("dms.menu.favorites"),
        href: "/dms/favorites",
        icon: <Star />,
        count: c.favorites ?? 18,
      },
      {
        key: "trash",
        label: t("dms.menu.recycleBin"),
        href: "/dms/trash",
        icon: <Trash2 />,
        count: c.trash ?? null,
      },
      {
        key: "reports",
        label: t("dms.menu.reports", "Reports"),
        href: "/dms/reports",
        icon: <BarChart3 />,
        count: null,
      },
    ],
    [t, c.library, c.favorites],
  );

  const sharingItems: NavItem[] = React.useMemo(
    () => [
      {
        key: "shared",
        label: t("dms.menu.shared"),
        href: "/dms/shared",
        icon: <Users />,
        count: c.shared ?? 42,
      },
      {
        key: "my-shares",
        label: t("dms.menu.myShares", "My Shares"),
        href: "/dms/my-shares",
        icon: <Share2 />,
        count: c.myShares ?? null,
      },
    ],
    [t, c.shared, c.myShares],
  );

  const opsItems: NavItem[] = React.useMemo(
    () => [
      {
        key: "activity",
        label: t("dms.menu.activity"),
        href: "/dms/activity-logger",
        icon: <Activity />,
        count: c.activity ?? null,
      },
      {
        key: "ocr",
        label: t("dms.menu.ocrTool"),
        href: "/dms/ocr",
        icon: <ScanText />,
        count: c.ocr ?? null,
      },
    ],
    [t, c.activity, c.ocr],
  );

  const settingsItems: NavItem[] = React.useMemo(
    () => [
      {
        key: "retention-policies",
        label: t("dms.menu.retentionPolicies"),
        href: "/dms/settings/retention",
        icon: <Database />,
        count: null,
      },
      {
        key: "size-limits",
        label: t("dms.menu.sizeLimits"),
        href: "/dms/settings/size-limits",
        icon: <File />,
        count: null,
      },
      {
        key: "document-templates",
        label: t("dms.menu.documentTemplates"),
        href: "/dms/settings/document-templates",
        icon: <FileText />,
        count: null,
      },
    ],
    [t],
  );

  const openUpload = React.useCallback(() => {
    const canOpenInPlace =
      location.pathname.startsWith("/dms/documents") ||
      location.pathname.startsWith("/dms/browse");

    if (onUploadClick) {
      onUploadClick();
      return;
    }

    fireQuickAction("upload");
    if (!canOpenInPlace) {
      navigate("/dms/documents");
    }
  }, [location.pathname, navigate, onUploadClick]);

  const openNewFolder = React.useCallback(() => {
    goDocs();
    setTimeout(() => fireQuickAction("newFolder"), 120);
  }, [goDocs]);

  const openShare = React.useCallback(() => {
    goDocs();
    queueMicrotask(() => onShareCenterClick?.());
  }, [goDocs, onShareCenterClick]);

  const openNewDoc = React.useCallback(() => {
    goNewDoc();
    queueMicrotask(() => onNewDocClick?.());
  }, [goNewDoc, onNewDocClick]);

  const openNewExcel = React.useCallback(() => {
    goNewExcel();
    queueMicrotask(() => onNewDocClick?.());
  }, [goNewExcel, onNewDocClick]);

  const openNewPowerPoint = React.useCallback(() => {
    goNewPowerPoint();
    queueMicrotask(() => onNewDocClick?.());
  }, [goNewPowerPoint, onNewDocClick]);

  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const body = document.body;
    const prev = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {
      body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  const MobileMenuContent = React.useCallback(
    ({ onDone }: { onDone?: () => void }) => {
      const [mobileOpenGroup, setMobileOpenGroup] = React.useState<
        string | null
      >(null);

      const handleItemClick = () => {
        onDone?.();
        onMobileNavigate?.();
        setMobileMenuOpen(false);
      };

      const helpClick = () => {
        startDmsTour();
      };

      return (
        <div
          className={`flex h-full min-h-0 flex-col ${classes.sidebar} ${classes.text}`}
        >
          <div
            className={`border-b border-dms-border px-4 py-4 shrink-0`}
          >
            <div className="flex items-center gap-3">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-dms-accent">
                <File className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-dms-text">
                  {t("dms.menu.documents")}
                </div>
                <div className="text-xs text-dms-text-secondary">
                  {t("dms.menu.yourFilesAndFolders")}
                </div>
              </div>
            </div>
          </div>

          <ScrollArea className="flex-1 min-h-0">
            <div className="p-3">
              <div className="mb-4 space-y-1">
                <NewActionsMenu
                  collapsed={false}
                  onUpload={openUpload}
                  onNewFolder={openNewFolder}
                  onNewDoc={openNewDoc}
                  onNewExcel={openNewExcel}
                  onNewPowerPoint={openNewPowerPoint}
                  onDone={handleItemClick}
                  dataTour={tourTarget("dms-new")}
                  uploadDataTour={tourTarget("dms-quick-upload")}
                />
                <OneDrivePillNavRow
                  item={notificationsItem}
                  collapsed={false}
                  onItemClick={handleItemClick}
                />
              </div>

              <SectionTitle title={t("dms.menu.main")} collapsed={false} />
              <div className="space-y-1">
                {primaryItems.map((item) => (
                  <OneDrivePillNavRow
                    key={item.key}
                    item={item}
                    collapsed={false}
                    onItemClick={handleItemClick}
                    forceActive={item.key === "library" && isBrowseRoute}
                    dataTour={
                      item.key === "library"
                        ? tourTarget("dms-myfiles")
                        : item.key === "recent"
                          ? tourTarget("dms-recent")
                          : item.key === "favorites"
                            ? tourTarget("dms-favorites")
                            : undefined
                    }
                  />
                ))}
              </div>

              <NavGroupAccordion
                groupKey="sharing"
                title={t("dms.menu.sharing")}
                collapsed={false}
                icon={<Users />}
                items={sharingItems}
                openKey={mobileOpenGroup}
                setOpenKey={setMobileOpenGroup}
                onItemClick={handleItemClick}
                dataTour={tourTarget("dms-sharing")}
              />

              <NavGroupAccordion
                groupKey="ops"
                title={t("dms.menu.toolsAndActivity")}
                collapsed={false}
                icon={<Activity />}
                items={opsItems}
                openKey={mobileOpenGroup}
                setOpenKey={setMobileOpenGroup}
                onItemClick={handleItemClick}
                dataTour={tourTarget("dms-tools")}
              />

              <NavGroupAccordion
                groupKey="settings"
                title={t("dms.menu.settings")}
                collapsed={false}
                icon={<Settings />}
                items={settingsItems}
                openKey={mobileOpenGroup}
                setOpenKey={setMobileOpenGroup}
                onItemClick={handleItemClick}
                dataTour={tourTarget("dms-settings")}
              />

              <SectionTitle title={t("dms.menu.storage")} collapsed={false} />
              <div data-tour={tourTarget("dms-storage")}>
                <StorageCard />
              </div>

              <div className="mt-5 border-t border-dms-border pt-4">
                <button
                  type="button"
                  data-tour={tourTarget("dms-help")}
                  onClick={helpClick}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors ${classes.hover} text-dms-text-strong`}
                >
                  <HelpCircle className="h-[18px] w-[18px] text-dms-text-secondary" />
                  <span>{t("dms.menu.helpAndSupport")}</span>
                </button>
              </div>
            </div>
          </ScrollArea>
        </div>
      );
    },
    [
      t,
      primaryItems,
      sharingItems,
      opsItems,
      settingsItems,
      openUpload,
      openNewFolder,
      openNewDoc,
      openNewExcel,
      openNewPowerPoint,
      openShare,
      notificationsItem,
      isBrowseRoute,
      onMobileNavigate,
      tourTarget,
      classes.panel,
      classes.text,
      classes.hover,
    ],
  );

  if (mobileVariant === "drawer") {
    return (
      <div className="h-full w-full">
        <MobileMenuContent onDone={onMobileNavigate} />
      </div>
    );
  }

  return (
    <>
      {mobileVariant === "header" && (
        <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-dms-surface border-b border-dms-border px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-dms-accent">
                <File className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-dms-text">
                  {t("dms.menu.documents")}
                </div>
              </div>
            </div>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-md p-2 text-dms-text-secondary hover:bg-dms-hover hover:text-dms-text-strong focus:outline-none focus:ring-2 focus:ring-dms-ring focus:ring-offset-2 focus:ring-offset-white focus:ring-offset-dms-bg"
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open menu</span>
                </button>
              </SheetTrigger>

              <SheetContent
                side="left"
                className="w-[280px] border-dms-border p-0 bg-dms-sidebar"
              >
                <MobileMenuContent onDone={() => setMobileMenuOpen(false)} />
              </SheetContent>
            </Sheet>
          </div>
        </div>
      )}

      <div className="hidden h-full min-h-0 flex-col md:flex">
        <div
          className={[
            "border-b border-dms-border shrink-0",
            collapsed ? "px-2 py-3" : "px-3 py-3",
          ].join(" ")}
        >
          <div
            className={[
              "flex items-center",
              collapsed ? "justify-center" : "gap-3",
            ].join(" ")}
          >
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-dms-accent">
              <File className="h-4 w-4 text-white" />
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-dms-text">
                  {t("dms.menu.documents")}
                </div>
              </div>
            )}
          </div>
        </div>

        <ScrollArea className="flex-1 min-h-0">
          <div
            className={["pb-24", collapsed ? "px-2 py-3" : "px-3 py-3"].join(
              " ",
            )}
          >
            <div className={collapsed ? "mb-4 mt-3" : "mb-6 mt-4"}>
              <NewActionsMenu
                collapsed={collapsed}
                onUpload={openUpload}
                onNewFolder={openNewFolder}
                onNewDoc={openNewDoc}
                onNewExcel={openNewExcel}
                onNewPowerPoint={openNewPowerPoint}
                dataTour={tourTarget("dms-new")}
                uploadDataTour={tourTarget("dms-quick-upload")}
              />
              <OneDrivePillNavRow
                item={notificationsItem}
                collapsed={collapsed}
              />
            </div>

            {!collapsed && (
              <SectionTitle title={t("dms.menu.main")} collapsed={collapsed} />
            )}

            <div className="space-y-1">
              {primaryItems.map((item) => (
                <OneDrivePillNavRow
                  key={item.key}
                  item={item}
                  collapsed={collapsed}
                  forceActive={item.key === "library" && isBrowseRoute}
                  dataTour={
                    item.key === "library"
                      ? tourTarget("dms-myfiles")
                      : item.key === "recent"
                        ? tourTarget("dms-recent")
                        : item.key === "favorites"
                          ? tourTarget("dms-favorites")
                          : undefined
                  }
                />
              ))}
            </div>

            <NavGroupAccordion
              groupKey="sharing"
              title={t("dms.menu.sharing")}
              collapsed={collapsed}
              icon={<Users />}
              items={sharingItems}
              openKey={desktopOpenGroup}
              setOpenKey={setDesktopOpenGroup}
              dataTour={collapsed ? undefined : tourTarget("dms-sharing")}
            />

            <NavGroupAccordion
              groupKey="ops"
              title={t("dms.menu.toolsAndActivity")}
              collapsed={collapsed}
              icon={<Activity />}
              items={opsItems}
              openKey={desktopOpenGroup}
              setOpenKey={setDesktopOpenGroup}
              dataTour={collapsed ? undefined : tourTarget("dms-tools")}
            />

            <NavGroupAccordion
              groupKey="settings"
              title={t("dms.menu.settings")}
              collapsed={collapsed}
              icon={<Settings />}
              items={settingsItems}
              openKey={desktopOpenGroup}
              setOpenKey={setDesktopOpenGroup}
              dataTour={collapsed ? undefined : tourTarget("dms-settings")}
            />
          </div>
        </ScrollArea>
      </div>

      {mobileVariant === "header" && <div className="md:hidden h-[64px]" />}
    </>
  );
}
