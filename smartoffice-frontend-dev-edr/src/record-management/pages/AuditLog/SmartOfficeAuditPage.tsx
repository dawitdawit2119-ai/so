import AuditLogPageShared from "@/shared/pages/audit-log/audit-log-page";
import { useTranslation } from "react-i18next";

type SmartOfficeAuditPageProps = {
  unitId?: string;
  organizationId?: string;
};

export default function SmartOfficeAuditPage({
  unitId,
  organizationId,
}: SmartOfficeAuditPageProps) {
  const { t } = useTranslation();

  return (
    <AuditLogPageShared
      moduleKey="record"
      unitId={unitId}
      organizationId={organizationId}
      title={t("auditLogShared.page.smartOfficeTitle")}
      subtitle={t("auditLogShared.page.smartOfficeSubtitle")}
      limit={10}
    />
  );
}
