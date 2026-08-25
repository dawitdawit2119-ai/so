import { useQuery } from "@tanstack/react-query";
import {
  fetchMyTeetersList,
  fetchSignatureList,
  fetchSignaturePresigned,
  fetchTeeterPresigned,
} from "@/record-management/services/api/signatureAndTeeterService";

export interface UploadedTeeter {
  id: string;
  url: string;
  name?: string;
}

export const useSignatureListWithPresigned = (employeeId: string) => {
  return useQuery({
    queryKey: ["signatureListWithPresigned", employeeId],
    queryFn: async () => {
      const meta = await fetchSignatureList(employeeId);

      const current = meta.items.find((s) => s.isCurrent);
      let presigned: string | null = null;

      if (current?.id) {
        const res = await fetchSignaturePresigned(current.id);
        presigned = res.presigned;
      }

      return {
        ...meta,
        presignedSignatureUrl: presigned,
        signatureId: current?.id ?? null,
      };
    },
    enabled: !!employeeId,
    staleTime: 1000 * 60 * 10, // cache for 10 mins
  });
};

export const useTeetersListWithPresigned = () => {
  return useQuery({
    queryKey: ["teetersListWithPresigned"],
    queryFn: async () => {
      const meta = await fetchMyTeetersList();

      const current = meta.items.filter(
        (t) => t.uploadedSuccessfully && t.isCurrent
      );
      const presignedTeeters: UploadedTeeter[] = await Promise.all(
        current.map(async (item) => {
          const { presigned } = await fetchTeeterPresigned(item.id);
          return {
            id: item.id,
            url: presigned,
            name: item?.name.en,
          };
        })
      );

      return {
        ...meta,
        presignedTeeters,
      };
    },
    staleTime: 1000 * 60 * 10,
  });
};
