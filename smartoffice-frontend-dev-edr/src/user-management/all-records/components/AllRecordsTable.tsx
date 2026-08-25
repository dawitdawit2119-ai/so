import { useTranslation } from "react-i18next";
import { useLocalizedName } from "@/shared/common/localizedName";
import { AdvancedTable } from "@/shared/common/ui/table/AdvancedTable";
import type { AllRecord } from "@/user-management/all-records/types";
import { AllRecordsColumnDefn } from "./AllRecordsColumns";

interface AllRecordsTableProps {
  records: AllRecord[];
  itemCount: number;
  pageIndex: number;
  pageSize: number;
  onPageChange: (pageIndex: number) => void;
}

const AllRecordsTable = ({
  records,
  itemCount,
  pageIndex,
  pageSize,
  onPageChange,
}: AllRecordsTableProps) => {
  const { t } = useTranslation();
  const localizedName = useLocalizedName();

  return (
    <AdvancedTable
      columns={AllRecordsColumnDefn(localizedName)}
      data={records}
      tableName={t("allRecords.title")}
      itemCount={itemCount}
      pageIndex={pageIndex}
      pageSize={pageSize}
      onPageChange={onPageChange}
      nextFunction={() => onPageChange(pageIndex + 1)}
      prevFunction={() => onPageChange(Math.max(pageIndex - 1, 0))}
      hideToolbarFilter
    />
  );
};

export default AllRecordsTable;
