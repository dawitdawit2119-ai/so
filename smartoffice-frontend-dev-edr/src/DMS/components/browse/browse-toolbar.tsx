import { ArrowLeft, UploadCloud, Plus, FolderIcon, Info } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { cn } from "@/shared/lib/utils";
import { useTranslation } from "react-i18next";

interface BrowseToolbarProps {
  pathIds: string[];
  onBack: () => void;
  onUpload: () => void;
  onNewDocument: () => void;
  onNewFolder: () => void;
  onOpenDetails: () => void;
  selectedIds: Set<string>;
  loading: boolean;
}

export default function BrowseToolbar({
  pathIds,
  onBack,
  onUpload,
  onNewDocument,
  onNewFolder,
  onOpenDetails,
  selectedIds,
  loading,
}: BrowseToolbarProps) {
  const { t } = useTranslation();
  const border = "border-dms-border";
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-dms-surface-secondary";
  const textMuted = "text-dms-text-disabled";
  const textStrong = "text-dms-text-strong";
  const hoverSoft = "hover:bg-dms-hover";
  const primaryBtn =
    "bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white";

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <Button
        type="button"
        variant="outline"
        onClick={onBack}
        disabled={pathIds.length === 0 || loading}
        className={cn(
          "inline-flex items-center gap-2 h-9 px-3 rounded-md border text-sm font-medium transition",
          pathIds.length === 0 || loading
            ? cn(surface, textMuted, border, "cursor-not-allowed")
            : cn(surface, textStrong, border, hoverSoft),
        )}
      >
        <ArrowLeft className="h-4 w-4" />
        {/* Back */}
        {t("dms.browse.toolbar.back")}
      </Button>

      <Button
        type="button"
        onClick={onUpload}
        disabled={loading}
        className={cn(
          "inline-flex items-center gap-2 h-9 px-3 rounded-md text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed",
          primaryBtn,
        )}
      >
        <UploadCloud className="h-4 w-4" />
        {/* Upload */}
        {t("dms.browse.toolbar.upload")}
      </Button>

      <Button
        type="button"
        variant="outline"
        onClick={onNewDocument}
        disabled={loading}
        className={cn(
          "inline-flex items-center gap-2 h-9 px-3 rounded-md border text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed",
          border,
          surface,
          textStrong,
          hoverSoft,
        )}
      >
        <Plus className="h-4 w-4" />
        {t("dms.browse.toolbar.new")}
      </Button>

      <Button
        type="button"
        variant="outline"
        onClick={onNewFolder}
        disabled={loading}
        className={cn(
          "inline-flex items-center gap-2 h-9 px-3 rounded-md border text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed",
          border,
          surface,
          textStrong,
          hoverSoft,
        )}
      >
        <FolderIcon className="h-4 w-4" />
        {t("dms.browse.toolbar.newFolder")}
      </Button>

      <Button
        type="button"
        variant="outline"
        onClick={onOpenDetails}
        disabled={selectedIds.size === 0 || loading}
        className={cn(
          "inline-flex items-center gap-2 h-9 px-3 rounded-md border text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed",
          border,
          surface,
          textStrong,
          hoverSoft,
        )}
      >
        <Info className="h-4 w-4" />
        {t("dms.browse.toolbar.openDetails")}
      </Button>
    </div>
  );
}
