import { Button } from "@/shared/common/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import {
  FilePlus,
  FolderPlus,
  Upload,
  FileText,
  FileSpreadsheet,
  Presentation,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export function NewMenuButton({
  onNewFolder,
  onUpload,
}: {
  onNewFolder: () => void;
  onUpload: () => void;
}) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const goToCreate = (kind: "doc" | "ppt" | "xls") => {
    navigate(`/dms/documents/new?type=${kind}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="gap-2 h-10 px-4 rounded-md bg-dms-accent text-white hover:bg-dms-accent-hover focus:ring-2 focus:ring-dms-ring focus:ring-dms-ring">
          <FilePlus className="h-4 w-4" />
          <span className="font-medium">{t("dms.documents.newMenu.trigger")}</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 mt-2">
        <DropdownMenuItem onClick={onNewFolder} className="gap-3 px-4 py-2.5 cursor-pointer">
          <FolderPlus className="h-4 w-4 flex-shrink-0" />
          <span className="flex-1">{t("dms.documents.newMenu.folder")}</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onUpload} className="gap-3 px-4 py-2.5 cursor-pointer">
          <Upload className="h-4 w-4 flex-shrink-0" />
          <span className="flex-1">{t("dms.documents.newMenu.upload")}</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-2" />

        <DropdownMenuItem onClick={() => goToCreate("doc")} className="gap-3 px-4 py-2.5 cursor-pointer">
          <FileText className="h-4 w-4 flex-shrink-0" />
          <span className="flex-1">{t("dms.documents.newMenu.doc")}</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => goToCreate("ppt")} className="gap-3 px-4 py-2.5 cursor-pointer">
          <Presentation className="h-4 w-4 flex-shrink-0" />
          <span className="flex-1">{t("dms.documents.newMenu.ppt")}</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => goToCreate("xls")} className="gap-3 px-4 py-2.5 cursor-pointer">
          <FileSpreadsheet className="h-4 w-4 flex-shrink-0" />
          <span className="flex-1">{t("dms.documents.newMenu.xls")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}