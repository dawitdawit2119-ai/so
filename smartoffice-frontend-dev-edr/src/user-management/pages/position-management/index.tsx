import PositionManagement from "@/user-management/components/position-management/PositionLists";
import { t } from "i18next";

const PositionManagementPage = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">{t("contentManagement.permissionManagement")}</h2>
      <PositionManagement />
    </div>
  );
};

export default PositionManagementPage;
