import type { OnlyOfficeConfig } from "../types/onlyoffice";
import { getEnvUrl } from "@/shared/config/env";

export async function fetchOnlyOfficeConfig(fileId: string): Promise<OnlyOfficeConfig> {
  const dmsApiUrl = getEnvUrl("VITE_DMS_API_URL");
  const res = await fetch(
    `${dmsApiUrl}/api/onlyoffice/config/${encodeURIComponent(fileId)}`
  );
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
