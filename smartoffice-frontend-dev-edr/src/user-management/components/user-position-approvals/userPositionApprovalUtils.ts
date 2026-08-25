export const getDisplayName = (
  value?: string | { en?: string; am?: string },
): string => {
  if (!value) return "-";
  return typeof value === "string" ? value : value.en || value.am || "-";
};

export const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
};
