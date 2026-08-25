import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { DmsErrors } from "src/util/dms-errors";
import { DocumentVersionService } from "./document-version.service";

@Injectable()
export class DocumentSummarizationService {
	constructor(
		private readonly documentVersionService: DocumentVersionService,
	) {}
	private readonly HF_API_BASE =
		"https://router.huggingface.co/hf-inference/models";
	private readonly HF_TOKEN = process.env.HF_TOKEN;
	private readonly HF_MODEL =
		process.env.HF_SUMMARIZE_MODEL || "sshleifer/distilbart-cnn-12-6";

	private chunkText(text: string, maxChars = 3500): string[] {
		const t = String(text || "").trim();
		if (!t) return [];
		if (t.length <= maxChars) return [t];
		const chunks = [];
		let start = 0;
		while (start < t.length) {
			let end = Math.min(start + maxChars, t.length);
			const slice = t.slice(start, end);
			const lastBreak = Math.max(
				slice.lastIndexOf(". "),
				slice.lastIndexOf("! "),
				slice.lastIndexOf("? "),
				slice.lastIndexOf("\n"),
			);
			if (lastBreak > 800) end = start + lastBreak + 1;
			chunks.push(t.slice(start, end).trim());
			start = end;
		}
		return chunks.filter(Boolean);
	}

	private sleep(ms: number) {
		return new Promise((r) => setTimeout(r, ms));
	}

	private async hfSummarizeOnce(text: string, attempt = 1): Promise<string> {
		if (!this.HF_TOKEN) {
			throw new ServiceUnavailableException(
				DmsErrors.SUMMARIZATION_UNAVAILABLE,
			);
		}
		const url = `${this.HF_API_BASE}/${encodeURIComponent(this.HF_MODEL)}`;
		const res = await fetch(url, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${this.HF_TOKEN}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				inputs: text,
				parameters: {
					max_length: 80,
					min_length: 12,
					do_sample: false,
					length_penalty: 2.0,
				},
				options: { wait_for_model: true },
			}),
		});
		let data = null;
		try {
			data = await res.json();
		} catch {
			data = null;
		}
		if (!res.ok) {
			const status = res.status;
			const errMsg = data?.error || "";
			if (status === 503 && data?.estimated_time) {
				const secs = Number(data.estimated_time) || 3;
				await this.sleep(Math.min(10000, Math.max(1500, secs * 1000)));
				return this.hfSummarizeOnce(text, attempt + 1);
			}
			if ((status === 502 || status === 503 || status === 504) && attempt < 3) {
				await this.sleep(800 * attempt);
				return this.hfSummarizeOnce(text, attempt + 1);
			}
			throw new ServiceUnavailableException(DmsErrors.SUMMARIZATION_FAILED);
		}
		if (Array.isArray(data) && data[0]?.summary_text)
			return String(data[0].summary_text);
		if (data?.summary_text) return String(data.summary_text);
		return "";
	}

	async summarizeDocument(
		documentId: string,
		user: TCurrentUser,
	): Promise<unknown> {
		const resp = await this.documentVersionService.getLatestVersionContent(
			documentId,
			user,
		);

		const summary = await this.summarize(resp.content);

		return {
			summary,
			content: resp.content,
			version: resp.documentVersion,
		};
	}

	async summarize(text: string): Promise<string> {
		if (text.length < 350) return text;
		const chunks = this.chunkText(text, 3500);
		if (!chunks.length) return "";
		if (chunks.length === 1) return this.hfSummarizeOnce(chunks[0]);
		const partials = [];
		for (const c of chunks) {
			const s = await this.hfSummarizeOnce(c);
			if (s) partials.push(s);
		}
		return partials.join(" ").trim();
	}
}
