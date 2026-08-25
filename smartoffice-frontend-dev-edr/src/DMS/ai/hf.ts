/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  HF_TOKEN,
  HF_ROUTER_BASE_URL,
  HF_SUMMARIZE_MODEL,
  HF_SUMMARY_MAX_LEN,
  HF_SUMMARY_MIN_LEN,
} from "@/DMS/config/dms.config";

export type HfSummarizeOptions = {
  model?: string;
  max_length?: number;
  min_length?: number;
  do_sample?: boolean;
  wait_for_model?: boolean;
  /**
   * Optional: if true, keeps paragraph formatting exactly as produced.
   * Default true (good for OnlyOffice paste/insert).
   */
  preserveFormatting?: boolean;
};

function coerceString(v: any) {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

export async function hfSummarize(
  text: string,
  opts: HfSummarizeOptions = {}
): Promise<string> {
  if (!HF_TOKEN) throw new Error("Missing VITE_HF_TOKEN");

  const input = coerceString(text).trim();
  if (!input) throw new Error("Empty input text");

  // keep payload reasonable for free tier
  const clipped = input.slice(0, 12000);

  const model = opts.model || HF_SUMMARIZE_MODEL;
  const base = (HF_ROUTER_BASE_URL || "").replace(/\/+$/, "");
  const url = `${base}/models/${encodeURIComponent(model)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${HF_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: clipped,
      parameters: {
        max_length: opts.max_length ?? HF_SUMMARY_MAX_LEN,
        min_length: opts.min_length ?? HF_SUMMARY_MIN_LEN,
        do_sample: opts.do_sample ?? false,
      },
      options: { wait_for_model: opts.wait_for_model ?? true },
    }),
  });

  let json: any = null;
  let rawText = "";
  try {
    rawText = await res.text();
    json = rawText ? JSON.parse(rawText) : null;
  } catch {
    // if not JSON, rawText still contains useful info
  }

  if (!res.ok) {
    const msg =
      json?.error ||
      json?.message ||
      rawText ||
      `Hugging Face error (${res.status})`;
    throw new Error(msg);
  }

  // HF response shapes
  const summary =
    (Array.isArray(json) && coerceString(json?.[0]?.summary_text)) ||
    coerceString(json?.summary_text) ||
    coerceString(json?.generated_text) ||
    "";

  const out = coerceString(summary).trim();
  if (!out) throw new Error("Empty summarization response");

  // ✅ OnlyOffice: preserve formatting (paragraphs/new lines)
  const preserve = opts.preserveFormatting ?? true;
  if (preserve) {
    // normalize Windows newlines to \n but keep line breaks
    return out.replace(/\r\n/g, "\n");
  }

  // if caller wants single-line
  return out.replace(/\r\n/g, "\n").replace(/\s+\n/g, " ").replace(/\n+/g, " ");
}
