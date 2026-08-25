/* eslint-disable @typescript-eslint/no-explicit-any */
let promise: Promise<void> | null = null;

function normalizeUrl(url: string) {
  return url.replace(/\/+$/, "");
}

export function getApiJsUrl(documentServerUrl: string) {
  return `${normalizeUrl(documentServerUrl)}/web-apps/apps/api/documents/api.js`;
}

export function loadOnlyOfficeScript(documentServerUrl: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as any).DocsAPI?.DocEditor) return Promise.resolve();

  if (promise) return promise;

  promise = new Promise<void>((resolve, reject) => {
    const src = getApiJsUrl(documentServerUrl);

    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("ONLYOFFICE api.js failed")), {
        once: true,
      });
      return;
    }

    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`ONLYOFFICE api.js failed to load: ${src}`));
    document.body.appendChild(s);
  });

  return promise;
}
