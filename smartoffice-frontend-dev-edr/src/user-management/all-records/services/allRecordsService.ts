import Cookies from "js-cookie";
import recordAxiosInstance from "@/shared/services/recordAxiosInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";
import type {
  AllRecordsParams,
  AllRecordsResponse,
  RecordDirection,
} from "@/user-management/all-records/types";

const RECORD_REPOSITORY_PATHS: Record<RecordDirection, string> = {
  outgoing: "/record-repository/smart",
  incoming: "/record-repository/non-smart",
};

const fetchRecordRepository = async (
  direction: RecordDirection,
  params: AllRecordsParams,
): Promise<AllRecordsResponse> => {
  const { unitId, ...rest } = params;
  const { data } = await recordAxiosInstance.get<AllRecordsResponse>(
    RECORD_REPOSITORY_PATHS[direction],
    {
      params: { unitId: unitId ?? Cookies.get("unit-id"), ...rest },
      headers: withHeaders(),
    },
  );
  return data;
};

export const fetchOutgoingRecords = (params: AllRecordsParams) =>
  fetchRecordRepository("outgoing", params);

export const fetchIncomingRecords = (params: AllRecordsParams) =>
  fetchRecordRepository("incoming", params);
