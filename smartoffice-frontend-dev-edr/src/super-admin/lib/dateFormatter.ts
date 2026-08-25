import { formatDistanceToNow, parseISO } from "date-fns";

export const getRelativeTime = (isoDate: string): string => {
  return formatDistanceToNow(parseISO(isoDate), { addSuffix: true });
};
