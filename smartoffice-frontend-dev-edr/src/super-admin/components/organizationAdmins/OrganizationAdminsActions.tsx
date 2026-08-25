import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../shared/common/ui/dropdown-menu";
import { Edit, MoreHorizontal, Trash, UserCheck, UserX } from "lucide-react";
import { Button } from "../../../shared/common/ui/button";
import { Link } from "react-router-dom";
import { OrganizationAdmin } from "@/super-admin/services/api/organizationAdminService";
import { toast } from "sonner";

interface OrganizationAdminsActionsProps {
  rowData: OrganizationAdmin;
}
const OrganizationAdminsActions: React.FC<OrganizationAdminsActionsProps> = ({
  rowData,
}) => {
  const handleDeleteClick = () => {
    toast.warning("Delete functionality not implemented yet");
  };

  const handleStatusChange = (status: string) => {
    toast.info(`Admin status change to ${status} not implemented yet`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            to={`/add_admin?id=${rowData.id}`}
            className="flex items-center w-full"
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Link>
        </DropdownMenuItem>
        {rowData.status !== "active" && (
          <DropdownMenuItem
            onClick={() => handleStatusChange("active")}
            className="flex items-center"
          >
            <UserCheck className="mr-2 h-4 w-4" />
            Activate
          </DropdownMenuItem>
        )}
        {rowData.status === "active" && (
          <DropdownMenuItem
            onClick={() => handleStatusChange("inactive")}
            className="flex items-center"
          >
            <UserX className="mr-2 h-4 w-4" />
            Deactivate
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={() => handleDeleteClick()}
          className="flex items-center"
        >
          <Trash className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default OrganizationAdminsActions;
