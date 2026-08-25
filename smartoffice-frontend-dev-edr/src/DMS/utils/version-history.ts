export type SortableDocumentVersion = {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  version?: string | number | null;
  versionNumber?: string | number | null;
};

function toFiniteNumber(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function toTime(value: unknown) {
  if (!value) return 0;
  const n = new Date(String(value)).getTime();
  return Number.isFinite(n) ? n : 0;
}

export function sortDocumentVersions<T extends SortableDocumentVersion>(
  versions: T[],
) {
  return [...versions].sort((a, b) => {
    const aVersion = toFiniteNumber(a.versionNumber ?? a.version);
    const bVersion = toFiniteNumber(b.versionNumber ?? b.version);

    if (aVersion !== null && bVersion !== null && aVersion !== bVersion) {
      return bVersion - aVersion;
    }

    if (aVersion !== null && bVersion === null) return -1;
    if (aVersion === null && bVersion !== null) return 1;

    return (
      toTime(b.createdAt ?? b.updatedAt) - toTime(a.createdAt ?? a.updatedAt)
    );
  });
}
