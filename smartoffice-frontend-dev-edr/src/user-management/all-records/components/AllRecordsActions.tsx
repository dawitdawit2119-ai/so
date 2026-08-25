import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/common/ui/button";
import type { AllRecord } from "@/user-management/all-records/types";

interface AllRecordsActionsProps {
  record: AllRecord;
}

export default function AllRecordsActions({ record }: AllRecordsActionsProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <Button
      variant="viewDetail"
      onClick={() => navigate(`/record-management/all-records/${record.id}`)}
    >
      {t("allRecords.viewDetails")}
    </Button>
  );
}
