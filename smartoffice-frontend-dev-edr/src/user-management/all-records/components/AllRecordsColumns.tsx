import { ColumnDef } from "@tanstack/react-table";
import { t } from "i18next";
import i18n from "@/i18n";
import type { AllRecord } from "@/user-management/all-records/types";
import AllRecordsActions from "./AllRecordsActions";
import { renderStatus } from "@/record-management/utils/renderDetails";

const displayValue = (value?: string | { en?: string; am?: string }) =>
  typeof value === "string" ? value : value?.en || value?.am || "—";

const getSenderInfo = (
  record: AllRecord,
  localizedName: (name?: { am?: string; en?: string }) => string,
): string => {
  const initiator = record.initiator;
  if (!initiator) return "—";

  const empName = localizedName(initiator.employee?.name);
  const position = localizedName(initiator.position?.name);

  if (empName === position) return empName || "—";
  return empName && position
    ? `${empName} (${position})`
    : empName || position || "—";
};

/**
 * AllRecordsColumnDefn
 * @param localizedName - function to translate multilingual names
 */
export const AllRecordsColumnDefn = (
  localizedName: (name?: { am?: string; en?: string }) => string,
): ColumnDef<AllRecord>[] => {
  const getReceiverInfo = (record: AllRecord): string => {
    const content = record.content?.[0];
    const receivers: string[] = [];
    const seenPositionIds = new Set<string>();
    const seenPositionNames = new Set<string>();

    // Add employee receivers with positions
    (content?.receiverEmployees ?? []).forEach((re) => {
      const empName = localizedName(re.employeePosition?.employee?.name);
      const position = localizedName(re.employeePosition?.position?.name);
      const positionId = re.employeePosition?.position?.id;

      if (positionId) seenPositionIds.add(positionId);
      if (position) seenPositionNames.add(position);
      receivers.push(
        empName && position ? `${empName} (${position})` : empName || position,
      );
    });

    // Add position receivers (avoid duplicates by id or name)
    (content?.receiverPositions ?? []).forEach((rp) => {
      const positionName = localizedName(rp.position?.name);
      if (
        positionName &&
        !seenPositionIds.has(rp.position?.id ?? "") &&
        !seenPositionNames.has(positionName)
      ) {
        receivers.push(positionName);
        seenPositionNames.add(positionName);
        if (rp.position?.id) seenPositionIds.add(rp.position.id);
      }
    });

    // Fallback for non-smart receivers
    if (!receivers.length) {
      const fallback = [
        ...(content?.nonSmartOfficeReceivers ?? []),
        ...(content?.nonSmartReceivers ?? [])
          .filter((r) => !r.isCc)
          .map((r) => r.name ?? ""),
      ].filter(Boolean);
      receivers.push(...fallback);
    }

    const uniqueReceivers = [...new Set(receivers.filter(Boolean))];
    return uniqueReceivers.length ? uniqueReceivers.join(", ") : "—";
  };

  return [
    {
      accessorKey: "referenceNumber",
      header: () => t("allRecords.reference"),
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.referenceNumber || "—"}
        </span>
      ),
    },
    {
      id: "subject",
      header: () => t("allRecords.subject"),
      cell: ({ row }) => {
        const displaySubject = displayValue(
          row.original.content[0]?.subject,
        ).slice(0, 30);
        const isTruncated =
          displayValue(row.original.content[0]?.subject).length > 30;
        const fullSubject = displayValue(row.original.content[0]?.subject);
        return (
          <span className="block max-w-xs truncate" title={fullSubject}>
            {displaySubject}
            {isTruncated && "..."}
          </span>
        );
      },
    },
    {
      id: "recordTypeKey",
      header: () => t("allRecords.recordType"),
      cell: ({ row }) => (
        <span>{displayValue(row.original.recordTypeKey)}</span>
      ),
    },
    {
      id: "sender",
      header: () => t("allRecords.sender"),
      cell: ({ row }) => (
        <span>{getSenderInfo(row.original, localizedName)}</span>
      ),
    },
    {
      id: "receivers",
      header: () => t("allRecords.receivers"),
      cell: ({ row }) => {
        const displayReceivers = getReceiverInfo(row.original).slice(0, 30);
        const isTruncated = getReceiverInfo(row.original).length > 30;
        const Receivers = getReceiverInfo(row.original);

        return (
          <span className="block max-w-xs truncate" title={Receivers}>
            {displayReceivers}
            {isTruncated && "..."}
          </span>
        );
      },
    },
    {
      accessorKey: "statusKey",
      header: () => t("allRecords.status"),
      cell: ({ row }) => {
        return renderStatus(
          row.original.statusKey ?? "",
          row.original.statusKey ?? "",
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: () => t("allRecords.created"),
      cell: ({ row }) =>
        row.original.createdAt
          ? new Date(row.original.createdAt).toLocaleDateString()
          : "—",
    },
    {
      id: "actions",
      header: () => t("allRecords.action"),
      cell: ({ row }) => <AllRecordsActions record={row.original} />,
    },
  ];
};
