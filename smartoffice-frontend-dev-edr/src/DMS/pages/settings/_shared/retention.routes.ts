export function buildRetentionListUrl() {
  return "/dms/settings/retention";
}

export function buildRetentionCreateUrl() {
  return "/dms/settings/retention/new";
}

export function buildRetentionDetailsUrl(id: string) {
  return `/dms/settings/retention/${encodeURIComponent(id)}`;
}

export function buildRetentionEditUrl(id: string) {
  return `/dms/settings/retention/${encodeURIComponent(id)}/edit`;
}
