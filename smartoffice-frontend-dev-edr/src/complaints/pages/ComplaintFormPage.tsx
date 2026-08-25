import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import SubmitExternalRecordForm from "@/external-portal/components/outgoing/submitExternalRecords";
import { PortalFormPage } from "@/external-portal/components/shared/PortalFormPrimitives";
import { ComplaintPageLayout } from "../components/ComplaintPageLayout";
import { COMPLAINT_RECORDS_PATH } from "../utils/complaintRoutes";

export default function ComplaintFormPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <ComplaintPageLayout
      heroTitle={t("complaint.submit")}
      heroSubtitle={t("complaint.fayda.formSubtitle")}
    >
      <PortalFormPage className="min-h-0 w-full bg-transparent py-0">
        <SubmitExternalRecordForm
          onCancel={() => navigate(COMPLAINT_RECORDS_PATH)}
        />
      </PortalFormPage>
    </ComplaintPageLayout>
  );
}
