/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
// @ts-ignore - OnlyOffice type declarations issue
import { DocumentEditor } from "@onlyoffice/document-editor-react";
import type { OnlyOfficeConfig } from "@/DMS/types/onlyoffice";

type Props = {
  documentServerUrl: string;
  config: OnlyOfficeConfig;
  className?: string;

  onReady?: (editor: any) => void;

  onActiveEditorsChange?: (count: number) => void;
  onError?: (error: any) => void;
};

function safeKey(cfg: OnlyOfficeConfig) {
  return (cfg as any)?.document?.key || "doc";
}

function domIdFromKey(key: string) {
  return `onlyoffice-${String(key).replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}

export function OnlyOfficeEditor({
  documentServerUrl,
  config,
  onReady,
  className,
  onActiveEditorsChange,
  onError,
}: Props) {
  const key = React.useMemo(() => safeKey(config), [config]);
  const id = React.useMemo(() => domIdFromKey(key), [key]);

  const editorRef = React.useRef<any>(null);

  const tryBindEditorInstance = React.useCallback(() => {
    try {
      const w = window as any;
      const inst = w?.DocEditor?.instances?.[id];
      if (inst) {
        editorRef.current = inst;
        onReady?.(inst);
        return true;
      }
    } catch {
      console.log("OnlyOffice: failed to bind editor instance");
    }
    return false;
  }, [id, onReady]);

  React.useEffect(() => {
    let tries = 0;
    const t = window.setInterval(() => {
      tries += 1;
      if (tryBindEditorInstance() || tries >= 20) window.clearInterval(t);
    }, 150);

    return () => window.clearInterval(t);
  }, [tryBindEditorInstance]);

  return (
    <div
      className={
        className ??
        "h-[calc(100vh-120px)] w-full overflow-hidden rounded-xl border bg-dms-surface dark:bg-slate-900"
      }
    >
      <DocumentEditor
        key={key}
        id={id}
        documentServerUrl={documentServerUrl}
        config={config as any}
        height="100%"
        width="100%"
        events_onDocumentReady={() => {
          tryBindEditorInstance();
          onActiveEditorsChange?.(1);
        }}
        events_onError={(e: any) => {
          console.error("[OnlyOffice] events_onError", {
            id,
            documentServerUrl,
            documentUrl: (config as any)?.document?.url,
            error: e,
          });
          onError?.(e);
        }}
        onLoadComponentError={(errorCode: number, errorDescription: string) => {
          console.error("[OnlyOffice] onLoadComponentError", {
            id,
            documentServerUrl,
            documentUrl: (config as any)?.document?.url,
            errorCode,
            errorDescription,
          });
          onError?.({ data: { error: errorCode, description: errorDescription } });
        }}
      />
    </div>
  );
}
