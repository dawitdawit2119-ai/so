import { useQuery } from "@tanstack/react-query";
import {
  fetchImmediateChildPositions,
  fetchPositionById,
} from "../services/api/participantService";

export const useParticipants = () => {
  return useQuery({
    queryKey: ["participants"],
    queryFn: fetchImmediateChildPositions,
  });
};

export const usePosition = (positionId: string) => {
  return useQuery({
    queryKey: ["position", positionId],
    queryFn: () => fetchPositionById(positionId),
    enabled: !!positionId,
  });
};
