"use client";

import { useCallback, useEffect, useState } from "react";
import { ImagePlus, Loader2, Wand2 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { Button, ErrorNote } from "@/components/ui";

export interface AssetInfo {
  id: string;
  name: string;
  kind: string;
  status: string;
  downloadUrl: string | null;
}

const KINDS = ["SIGNATURE", "SEAL", "STAMP", "LOGO", "IMAGE"];

export function AssetLibrary({ onPick }: { onPick: (asset: AssetInfo) => void }) {
  const [assets, setAssets] = useState<AssetInfo[]>([]);
  const [kind, setKind] = useState("SIGNATURE");
  const [removeBg, setRemoveBg] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    api
      .get<AssetInfo[]>("/api/v2/letter-templates/assets")
      .then(setAssets)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load assets"));
  }, []);
  useEffect(reload, [reload]);

  const upload = async (file: File) => {
    setError(null);
    try {
      let blob: Blob = file;
      let name = file.name;
      let contentType = file.type || "image/png";
      if (removeBg) {
        setBusy("Removing background (AI model loads on first use — may take a while)…");
        // Loaded from CDN at runtime: the library's WASM/model assets resolve
        // relative to its own module URL, and webpack never has to bundle
        // onnxruntime (which breaks Next's build).
        const dynamicImport = new Function("url", "return import(url)") as (
          url: string,
        ) => Promise<{ removeBackground: (input: Blob) => Promise<Blob> }>;
        const { removeBackground } = await dynamicImport(
          "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm",
        );
        blob = await removeBackground(file);
        name = file.name.replace(/\.[^.]+$/, "") + ".png";
        contentType = "image/png";
      }
      setBusy("Uploading…");
      const ticket = await api.post<{ id: string; uploadUrl: string }>(
        "/api/v2/letter-templates/assets",
        { name, kind, contentType, sizeBytes: blob.size },
      );
      const put = await fetch(ticket.uploadUrl, {
        method: "PUT",
        body: blob,
        headers: { "Content-Type": contentType },
      });
      if (!put.ok) throw new Error(`Storage upload failed (${put.status})`);
      await api.patch(`/api/v2/letter-templates/assets/${ticket.id}/uploaded`);
      reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        Asset library
      </h4>
      <div className="space-y-2 rounded-lg border border-slate-200 p-3">
        <select
          className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input type="checkbox" checked={removeBg} onChange={(e) => setRemoveBg(e.target.checked)} />
          <span className="flex items-center gap-1">
            <Wand2 size={12} className="text-primary-500" /> AI background removal
          </span>
        </label>
        <label className="block">
          <span className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500 hover:border-primary-400 hover:text-primary-600">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
            {busy ?? "Upload image"}
          </span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={busy !== null}
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
        </label>
        <ErrorNote message={error} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {assets
          .filter((asset) => asset.downloadUrl)
          .map((asset) => (
            <button
              key={asset.id}
              onClick={() => onPick(asset)}
              title={`${asset.name} (${asset.kind}) — click to place on canvas`}
              className="rounded-lg border border-slate-200 bg-white p-1.5 hover:border-primary-400"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset.downloadUrl!}
                alt={asset.name}
                className="h-16 w-full object-contain"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg,#eee 25%,transparent 25%,transparent 75%,#eee 75%),linear-gradient(45deg,#eee 25%,transparent 25%,transparent 75%,#eee 75%)",
                  backgroundSize: "12px 12px",
                  backgroundPosition: "0 0, 6px 6px",
                }}
              />
              <p className="mt-1 truncate text-[10px] text-slate-500">{asset.name}</p>
            </button>
          ))}
      </div>
      {assets.length === 0 && (
        <p className="text-xs text-slate-400">No assets yet — upload a signature, seal, or stamp.</p>
      )}
    </div>
  );
}
