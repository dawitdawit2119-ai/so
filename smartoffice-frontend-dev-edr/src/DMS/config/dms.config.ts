import { getEnv, getEnvUrl, getEnvUrlStrict } from "@/shared/config/env";

// Core DMS API endpoints - REQUIRED from .env, no fallbacks allowed
// Using lazy getters to prevent errors at module load time if env vars aren't loaded yet
let _dmsApiUrl: string | null = null;
let _recordApiUrl: string | null = null;
let _performanceApiUrl: string | null = null;
let _objectiveApiUrl: string | null = null;
let _userManagementApiUrl: string | null = null;

export function getDmsApiUrl(): string {
  if (!_dmsApiUrl) {
    _dmsApiUrl = getEnvUrlStrict("VITE_DMS_API_URL");
  }
  return _dmsApiUrl;
}

export function getRecordApiUrl(): string {
  if (!_recordApiUrl) {
    _recordApiUrl = getEnvUrlStrict("VITE_RECORD_API_URL");
  }
  return _recordApiUrl;
}

export function getPerformanceApiUrl(): string {
  if (!_performanceApiUrl) {
    _performanceApiUrl = getEnvUrlStrict("VITE_PERFORMANCE_API_URL");
  }
  return _performanceApiUrl;
}

export function getObjectiveApiUrl(): string {
  if (!_objectiveApiUrl) {
    _objectiveApiUrl = getEnvUrlStrict("VITE_OBJECTIVE_API_URL");
  }
  return _objectiveApiUrl;
}

export function getUserManagementApiUrl(): string {
  if (!_userManagementApiUrl) {
    _userManagementApiUrl = getEnvUrlStrict("VITE_API_URL");
  }
  return _userManagementApiUrl;
}

// Backward compatibility - access as properties (lazy)
export const DMS_API_URL = {
  toString: () => getDmsApiUrl(),
  valueOf: () => getDmsApiUrl(),
  [Symbol.toPrimitive]: () => getDmsApiUrl(),
} as any as string;

export const RECORD_API_URL = {
  toString: () => getRecordApiUrl(),
  valueOf: () => getRecordApiUrl(),
  [Symbol.toPrimitive]: () => getRecordApiUrl(),
} as any as string;

export const PERFORMANCE_API_URL = {
  toString: () => getPerformanceApiUrl(),
  valueOf: () => getPerformanceApiUrl(),
  [Symbol.toPrimitive]: () => getPerformanceApiUrl(),
} as any as string;

export const OBJECTIVE_API_URL = {
  toString: () => getObjectiveApiUrl(),
  valueOf: () => getObjectiveApiUrl(),
  [Symbol.toPrimitive]: () => getObjectiveApiUrl(),
} as any as string;

export const USER_MANAGEMENT_API_URL = {
  toString: () => getUserManagementApiUrl(),
  valueOf: () => getUserManagementApiUrl(),
  [Symbol.toPrimitive]: () => getUserManagementApiUrl(),
} as any as string;

// Secondary DMS URLs
export const ONLYOFFICE_DS_URL: string = getEnvUrl(
  "VITE_ONLYOFFICE_DS_URL",
  false,
);

export const ONLYOFFICE_CALLBACK_BASE_URL: string =
  getEnvUrl("VITE_ONLYOFFICE_CALLBACK_BASE_URL", false) || DMS_API_URL;

export const AUDITLOG_API_URL: string = getEnvUrl(
  "VITE_AUDITLOG_API_URL",
  false,
);

// Validation warnings for missing secondary URLs
if (!ONLYOFFICE_DS_URL) console.warn("Missing VITE_ONLYOFFICE_DS_URL");
if (!AUDITLOG_API_URL) console.warn("Missing VITE_AUDITLOG_API_URL");

export const APP_PUBLIC_URL: string = getEnv("VITE_APP_PUBLIC_URL", {
  secure: true,
  trimTrailingSlash: true,
});

export const HF_TOKEN: string =
  getEnv("VITE_HF_TOKEN", { required: false }) ||
  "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";

export const HF_PROVIDER: string =
  getEnv("VITE_HF_PROVIDER", { required: false }) || "hf-inference";

export const HF_SUMMARIZE_MODEL: string =
  getEnv("VITE_HF_MODEL", { required: false }) || "facebook/bart-large-cnn";

export const HF_ROUTER_BASE_URL: string =
  getEnv("VITE_HF_ROUTER_BASE_URL", {
    required: false,
    secure: true,
    trimTrailingSlash: true,
    stripDocsSuffix: true,
  }) || `https://router.huggingface.co/${HF_PROVIDER}`;

export const HF_SUMMARY_MAX_LEN: number = Number(
  getEnv("VITE_HF_SUMMARY_MAX_LEN", { required: false }) || 140,
);

export const HF_SUMMARY_MIN_LEN: number = Number(
  getEnv("VITE_HF_SUMMARY_MIN_LEN", { required: false }) || 40,
);

if (!HF_TOKEN) console.warn("Missing VITE_HF_TOKEN");
