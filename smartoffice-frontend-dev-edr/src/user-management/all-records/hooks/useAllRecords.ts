import { useMutation } from "@tanstack/react-query";
import {
  fetchIncomingRecords,
  fetchOutgoingRecords,
} from "@/user-management/all-records/services/allRecordsService";
import type {
  AllRecordsParams,
  RecordDirection,
} from "@/user-management/all-records/types";

export const useAllRecords = (direction: RecordDirection) =>
  useMutation({
    mutationKey: ["all-records", direction],
    mutationFn: (params: AllRecordsParams) =>
      direction === "outgoing"
        ? fetchOutgoingRecords(params)
        : fetchIncomingRecords(params),
  });
