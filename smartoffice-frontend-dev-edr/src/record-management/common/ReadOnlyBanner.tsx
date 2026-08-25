import { useTranslation } from "react-i18next";
import { Eye } from "lucide-react";

/**
 * Banner shown on record pages a delegator may read but not change, so the
 * missing action buttons read as intentional rather than broken.
 */
const ReadOnlyBanner = () => {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/40"
    >
      <Eye className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
          {t("msg.readOnlyDelegation")}
        </p>
        <p className="mt-0.5 text-sm text-amber-800/90 dark:text-amber-300/90">
          {t("msg.readOnlyDelegationMsg")}
        </p>
      </div>
    </div>
  );
};

export default ReadOnlyBanner;
