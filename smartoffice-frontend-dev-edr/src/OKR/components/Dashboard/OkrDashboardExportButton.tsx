import { useState, type RefObject } from "react";
import { FileDown, Printer } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/shared/common/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/common/ui/tooltip";
import {
  exportDashboardToPdf,
  printDashboard,
} from "./exportDashboardPdf";

type DashboardRef =
  | RefObject<HTMLDivElement | null>
  | { current: HTMLDivElement | null };

export const OkrDashboardExportButton = ({
  dashboardRef,
  filename = "okr-dashboard.pdf",
  disabled = false,
}: {
  dashboardRef: DashboardRef;
  filename?: string;
  disabled?: boolean;
}) => {
  const { t } = useTranslation();
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPdf = async () => {
    if (!dashboardRef.current || disabled) return;

    setIsExporting(true);
    try {
      await exportDashboardToPdf(dashboardRef.current, filename);
      toast.success(
        t("okrDashboard.exportPdfSuccess", "Dashboard exported as PDF."),
      );
    } catch (error) {
      console.error("OKR dashboard PDF export failed:", error);
      toast.error(
        t("okrDashboard.exportPdfFailed", "Failed to export dashboard as PDF."),
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    if (!dashboardRef.current || disabled) return;

    try {
      printDashboard(dashboardRef.current);
    } catch (error) {
      console.error("OKR dashboard print failed:", error);
      toast.error(t("okrDashboard.printFailed", "Failed to print dashboard."));
    }
  };

  const pdfLabel = isExporting
    ? t("dashboard.exporting", "Exporting...")
    : t("dashboard.exportPdf", "Export PDF");
  const printLabel = t("dashboard.print", "Print");

  return (
    <div className="flex items-center gap-2" data-export-exclude>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden h-9 gap-2 bg-white sm:inline-flex dark:bg-gray-900"
            onClick={handleExportPdf}
            disabled={disabled || isExporting}
          >
            <FileDown className="h-4 w-4" />
            <span>{pdfLabel}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>{pdfLabel}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden h-9 gap-2 bg-white sm:inline-flex dark:bg-gray-900"
            onClick={handlePrint}
            disabled={disabled || isExporting}
          >
            <Printer className="h-4 w-4" />
            <span>{printLabel}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>{printLabel}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-9 bg-white sm:hidden dark:bg-gray-900"
            onClick={handleExportPdf}
            disabled={disabled || isExporting}
            aria-label={pdfLabel}
          >
            <FileDown className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{pdfLabel}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-9 bg-white sm:hidden dark:bg-gray-900"
            onClick={handlePrint}
            disabled={disabled || isExporting}
            aria-label={printLabel}
          >
            <Printer className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{printLabel}</TooltipContent>
      </Tooltip>
    </div>
  );
};
