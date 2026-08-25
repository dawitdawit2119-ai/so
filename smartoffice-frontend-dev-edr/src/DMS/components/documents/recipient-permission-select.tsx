import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import type { CollaboratorRole } from "@/DMS/pages/_shared/types";
import { useTranslation } from "react-i18next";

export interface RecipientPermissionSelectProps {
  value: CollaboratorRole;
  onChange: (role: CollaboratorRole) => void;
  disabled?: boolean;
}

const SELECTABLE_ROLES: CollaboratorRole[] = ["viewer", "editor"];

export function RecipientPermissionSelect({
  value,
  onChange,
  disabled,
}: RecipientPermissionSelectProps) {
  const { t } = useTranslation();

  return (
    <Select
      value={value}
      onValueChange={(v) => onChange(v as CollaboratorRole)}
      disabled={disabled}
    >
      <SelectTrigger
        className="h-8 w-[110px] shrink-0 border-dms-border bg-dms-surface text-xs focus:ring-1 focus:ring-[#0078D4] border-dms-border bg-dms-surface text-dms-text focus:ring-dms-ring"
        onClick={(e) => e.stopPropagation()}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SELECTABLE_ROLES.map((r) => (
          <SelectItem key={r} value={r} className="text-xs">
            {t(`dms.documents.shareModal.roles.${r}`, {
              defaultValue: r.charAt(0).toUpperCase() + r.slice(1),
            })}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
