import { useState } from "react";
import { Button } from "@/shared/common/ui/button";
import { Link } from "react-router-dom";
import { Plus, Loader2, UserPlus } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../shared/common/ui/card";
import { toast } from "sonner";
import { AdvancedTable } from "../../../shared/common/ui/table/AdvancedTable";
import { OrganizationAdminsColumnDefn } from "./OrganizationAdminsColumnDefn";
import { useOrganizations } from "@/super-admin/hooks/useOrganizations";
import { AssignOrgAdminDialog } from "./AssignOrgAdminDialog";
import { useTranslation } from "react-i18next";
import { useLocalizedName } from "@/shared/common/localizedName";

export default function OrganizationAdmins() {
  const [pageIndex, setPageIndex] = useState(0); // starts at 0
  const pageSize = 10;
  const { t } = useTranslation();
  const localizedName = useLocalizedName();
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { organizationsAdminsResponse, isLoading, isError, refetch } =
    useOrganizations("Admin", {
      take: pageSize,
      skip: pageIndex * pageSize,
      orderBy: "createdAt",
      order: "createdAt:Desc",
      name: searchTerm || undefined,
    });

  const handlePageChange = (newPage: number) => {
    setPageIndex(newPage);
  };

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    setPageIndex(0); // Reset to first page when search term changes
  };

  const handleRefresh = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <div className="text-sm text-muted-foreground">
            {t("organization.loadingAdmins")}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <div className="text-red-500 font-medium">
            {t("organization.errorLoadingAdmins")}
          </div>
          <Button variant="outline" onClick={() => refetch()}>
            {t("organization.retry")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 space-y-6 dark:bg-gray-900">
        <Card className="col-span-2 shadow-none border-none bg-transparent dark:bg-transparent px-0">
          <CardHeader className="flex flex-row justify-between items-center px-0">
            <CardTitle className="text-xl font-semibold dark:text-white">
              {t("organization.organizationAdmins")}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 dark:bg-transparent">
            <AdvancedTable
              columns={OrganizationAdminsColumnDefn(
                localizedName as (name?: { am?: string; en?: string }) => string
              )}
              data={organizationsAdminsResponse?.items || []}
              tableName="Organization Admins"
              toolBarPosition="right"
              refresh={handleRefresh}
              onGlobalFilterChange={handleSearchChange}
              disableClientFiltering={true}
              extraToolbar={
                <div className="flex gap-2">
                  <Button
                    onClick={() => setIsAssignDialogOpen(true)}
                    className="bg-[#4A6CF7] hover:bg-[#3a5ad4] text-white px-5 py-2 rounded-md text-sm font-medium shadow-md"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    {t("organization.assignAdmin")}
                  </Button>
                  <Link to="/user-management/add_admin">
                    <Button className="px-5 py-2 rounded-md text-sm font-medium shadow-md">
                      <Plus className="w-4 h-4 mr-2" />
                      {t("organization.addAdmin")}
                    </Button>
                  </Link>
                </div>
              }
              itemCount={organizationsAdminsResponse?.count || 0}
              pageIndex={pageIndex}
              onPageChange={handlePageChange}
              nextFunction={() => handlePageChange(pageIndex + 1)}
              prevFunction={() => handlePageChange(Math.max(pageIndex - 1, 0))}
            />
          </CardContent>
        </Card>
      </div>

      {/* Assign Admin Dialog */}
      <AssignOrgAdminDialog
        isOpen={isAssignDialogOpen}
        onClose={() => setIsAssignDialogOpen(false)}
        onSuccess={() => {
          refetch();
          toast.success(t("organization.adminAssignedSuccess"));
        }}
      />
    </>
  );
}
