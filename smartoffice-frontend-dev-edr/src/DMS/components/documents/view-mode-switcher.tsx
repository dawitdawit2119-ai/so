import * as React from "react";
import { LayoutGrid, Table2 } from "lucide-react";
import { Button } from "@/shared/common/ui/button";

export type DocumentsViewMode = "grid" | "table";

export function ViewModeSwitcher({
  value,
  onChange,
}: {
  value: DocumentsViewMode;
  onChange: (v: DocumentsViewMode) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-2xl border bg-background p-1 shadow-sm">
      <Button
        type="button"
        size="sm"
        variant={value === "grid" ? "default" : "ghost"}
        className={value === "grid" ? "bg-emerald-600 text-white hover:bg-emerald-700" : ""}
        onClick={() => onChange("grid")}
      >
        <LayoutGrid className="mr-2 h-4 w-4" />
        Cards
      </Button>

      <Button
        type="button"
        size="sm"
        variant={value === "table" ? "default" : "ghost"}
        className={value === "table" ? "bg-emerald-600 text-white hover:bg-emerald-700" : ""}
        onClick={() => onChange("table")}
      >
        <Table2 className="mr-2 h-4 w-4" />
        Table
      </Button>
    </div>
  );
}
