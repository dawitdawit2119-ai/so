import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

export const PlansEmployeePage = () => {
  const { yearId } = useParams<{ yearId: string }>();
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("organization.plans_employee")}
        </h1>
        <div className="text-sm text-gray-500">Plan Year: {yearId}</div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <p className="text-gray-600 dark:text-gray-300">
          Employee Plans management for plan year {yearId}
        </p>
        {/* Add your employee plans components here */}
      </div>
    </div>
  );
};
