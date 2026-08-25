/* eslint-disable @typescript-eslint/no-explicit-any */
import type { OnlyOfficeConfig } from "../types/onlyoffice";

export function createOnlyOfficeEditor(holderId: string, config: OnlyOfficeConfig) {
  const DocsAPI = (window as any).DocsAPI;
  if (!DocsAPI?.DocEditor) throw new Error("DocsAPI.DocEditor not found. Script not loaded?");

  const editor = new DocsAPI.DocEditor(holderId, config);

  return {
    destroy: () => {
      try {
        editor?.destroyEditor?.();
      } catch {
        const el = document.getElementById(holderId);
        if (el) el.innerHTML = "";
      }
    },
  };
}
