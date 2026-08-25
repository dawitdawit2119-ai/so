import { getEnv, getEnvUrl } from "@/shared/config/env";

export const ONLYOFFICE_DS_URL: string = getEnvUrl("VITE_ONLYOFFICE_DS_URL", false);

export const ONLYOFFICE_EXAMPLE_EDITOR_URL = `${ONLYOFFICE_DS_URL.replace(/\/$/, "")}/example/editor`;

type ExampleMode = "edit" | "view";

export function buildOnlyOfficeExampleUrl(args: {
  mode?: ExampleMode;
  fileName: string;
  userId?: string;
  lang?: string;
  directUrl?: boolean;
}) {
  const {
    mode = "edit",
    fileName,
    userId = "uid-1",
    lang = "en",
    directUrl = false,
  } = args;

  const qs = new URLSearchParams({
    mode,
    fileName,
    userid: userId,
    lang,
    directUrl: String(directUrl),
  });

  return `${ONLYOFFICE_EXAMPLE_EDITOR_URL}?${qs.toString()}`;
}
export const APP_PUBLIC_URL: string =
  getEnv("VITE_APP_PUBLIC_URL", { secure: true, trimTrailingSlash: true });

if (!ONLYOFFICE_DS_URL) console.warn("Missing ONLYOFFICE_DS_URL");
if (!APP_PUBLIC_URL)
  console.warn("Missing APP_PUBLIC_URL (VITE_APP_PUBLIC_URL)");
export const ONLYOFFICE_CALLBACK_URL: string =
  getEnv("VITE_ONLYOFFICE_CALLBACK_URL", {
    required: false,
    secure: true,
    trimTrailingSlash: true,
  });
