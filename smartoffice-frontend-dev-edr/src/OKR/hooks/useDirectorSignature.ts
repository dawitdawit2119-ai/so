import { useQuery } from "@tanstack/react-query";
import {
  fetchSignatureList,
  fetchSignaturePresigned,
} from "@/record-management/services/api/signatureAndTeeterService";

/**
 * Query hook to fetch current director signature
 * @param employeeId - The employee's ID
 * @returns Query result with signature data or null if no signature exists
 */
export const useDirectorSignature = (employeeId: string) =>
  useQuery({
    queryKey: ["directorSignature", employeeId],
    queryFn: async () => {
      const meta = await fetchSignatureList(employeeId);
      const current = meta.items.find((s) => s.isCurrent);

      if (!current?.id) {
        return null;
      }

      const res = await fetchSignaturePresigned(current.id);
      return {
        id: current.id,
        presignedUrl: res.presigned,
        fileName: current.fileInfo?.fileName || "signature",
        isCurrent: true,
      };
    },
    enabled: !!employeeId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
