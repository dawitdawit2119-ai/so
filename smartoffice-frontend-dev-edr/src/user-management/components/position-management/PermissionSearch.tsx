import React, { useState, useEffect, useMemo, useRef } from "react";
import { Input } from "@/shared/common/ui/input";
import { Checkbox } from "@/shared/common/ui/checkbox";
import { usePermissionManager } from "@/user-management/hooks/usePermissionManager";
import { PermissionDto } from "@/user-management/dto/permissions/permissonDto";
import { useLocalizedName } from "@/shared/common/localizedName";
import { t } from "i18next";
import { Search, Loader2 } from "lucide-react";

interface PermissionSearchProps {
  selectedPermissions: string[];
  onPermissionChange: (permissionId: string, checked: boolean) => void;
  applicationId?: string;
  disabled?: boolean;
}

const INITIAL_TAKE = 50; // Initial number of items to fetch

export const PermissionSearch: React.FC<PermissionSearchProps> = ({
  selectedPermissions,
  onPermissionChange,
  applicationId,
  disabled = false,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [take, setTake] = useState(INITIAL_TAKE); // Start with 50
  const hasSetTotalCount = useRef(false); // Track if we've set the total count

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const localizedName = useLocalizedName();

  /** ------------------ 1. Debounce Search ------------------ */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setTake(INITIAL_TAKE); // Reset to 50
      hasSetTotalCount.current = false; // Reset the flag
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  /** ------------------ 2. Fetch Permissions ------------------ */
  const { permissions, isPermissionsLoading } = usePermissionManager({
    params: applicationId
      ? {
          take,
          skip: 0, // Always skip 0, we fetch everything at once
          search: debouncedSearchTerm || undefined,
          applicationId,
        }
      : undefined,
  });

  /** ------------------ 3. Update take to total count after first fetch ------------------ */
  useEffect(() => {
    if (
      permissions?.count &&
      !hasSetTotalCount.current &&
      take !== permissions.count
    ) {
      hasSetTotalCount.current = true;
      setTake(permissions.count); // Fetch all items
    }
  }, [permissions?.count, take]);

  /** ------------------ 4. Client-side Filtering (Optional) ------------------ */
  const filteredPermissions = useMemo(() => {
    if (!permissions?.items?.length) return [];
    if (!searchTerm.trim()) return permissions.items;

    return permissions.items.filter((perm: PermissionDto) => {
      const name = localizedName(perm.name).toLowerCase();
      const key = perm.key.toLowerCase();
      const search = searchTerm.toLowerCase();
      return name.includes(search) || key.includes(search);
    });
  }, [permissions?.items, searchTerm, localizedName]);

  /** ------------------ Render ------------------ */
  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder={t("contentManagement.searchPermissions")}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Permission List Container */}
      {!applicationId ? (
        <div className="max-h-96 overflow-y-auto border rounded-md p-4 bg-background text-center text-gray-500">
          {t("contentManagement.selectApplicationToLoadPermissions") ||
            "Select an application to load permissions."}
        </div>
      ) : isPermissionsLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : (
        <div
          ref={scrollContainerRef}
          className="max-h-96 overflow-y-auto border rounded-md p-4 bg-background"
        >
          {filteredPermissions.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              {searchTerm
                ? t("contentManagement.noPermissionsFound")
                : t("contentManagement.noPermissionsAvailable")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPermissions.map((perm: PermissionDto) => (
                <div
                  key={perm.id}
                  className="flex flex-row items-start space-x-3 space-y-0"
                >
                  <Checkbox
                    checked={selectedPermissions.includes(perm.id)}
                    disabled={disabled}
                    onCheckedChange={(checked) => {
                      if (!disabled) onPermissionChange(perm.id, !!checked);
                    }}
                  />
                  <label className="capitalize cursor-pointer font-normal text-sm">
                    {localizedName(perm.name)}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer Info */}
      {filteredPermissions.length > 0 && (
        <div className="text-xs text-muted-foreground px-1">
          {t("contentManagement.showingPermissions", {
            count: filteredPermissions.length,
            total: permissions?.count || 0,
          })}
        </div>
      )}
    </div>
  );
};
