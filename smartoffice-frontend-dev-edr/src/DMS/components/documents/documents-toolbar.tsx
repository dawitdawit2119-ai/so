import * as React from "react";
import type { DocumentsQueryState, DmsSortKey } from "../../types/dms";
import { Input } from "@/shared/common/ui/input";
import { Button } from "@/shared/common/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/shared/common/ui/toggle-group";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/common/ui/dropdown-menu";
import { Search, LayoutGrid, List, ArrowUpDown } from "lucide-react";
import { NewMenuButton } from "./new-menu-button";
import { useTranslation } from "react-i18next";

export function DocumentsToolbar({
  state,
  onChange,
  onNewFolder,
  onUpload,
  onCreateDoc,
}: {
  state: DocumentsQueryState;
  onChange: (next: Partial<DocumentsQueryState>) => void;
  onNewFolder: () => void;
  onUpload: () => void;
  onCreateDoc: (kind: "doc" | "ppt" | "xls") => void;
}) {
  const { t } = useTranslation();

  // Define sort labels inside the component to respond to language changes
  const sortLabels: Record<DmsSortKey, string> = {
    updated_desc: t("dms.documents.toolbar.sort.updated_desc"),
    updated_asc: t("dms.documents.toolbar.sort.updated_asc"),
    name_asc: t("dms.documents.toolbar.sort.name_asc"),
    name_desc: t("dms.documents.toolbar.sort.name_desc"),
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 w-full sm:max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder={t("dms.documents.toolbar.searchPlaceholder")}
            value={state.search}
            onChange={(e) => onChange({ search: e.target.value })}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 justify-between sm:justify-end">
        <ToggleGroup
          type="single"
          value={state.view}
          onValueChange={(v: string) => v && onChange({ view: v as any })}
        >
          <ToggleGroupItem value="grid" aria-label={t("dms.toolbar.view.grid")}>
            <LayoutGrid className="h-4 w-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label={t("dms.toolbar.view.list")}>
            <List className="h-4 w-4" />
          </ToggleGroupItem>
        </ToggleGroup>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2 h-10">
              <ArrowUpDown className="h-4 w-4" />
              {sortLabels[state.sort]}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {(Object.entries(sortLabels) as [DmsSortKey, string][]).map(([key, label]) => (
              <DropdownMenuItem
                key={key}
                onClick={() => onChange({ sort: key })}
              >
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <NewMenuButton
          onNewFolder={onNewFolder}
          onUpload={onUpload}
        />
      </div>
    </div>
  );
}