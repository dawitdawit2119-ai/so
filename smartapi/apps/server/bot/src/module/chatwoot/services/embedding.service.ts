import { Injectable } from "@nestjs/common";
import axios from "axios";

@Injectable()
export class EmbeddingService {
	private baseUrl = process.env.OLAM_API_BASE_URL || "http://localhost:11434";
	private embedEndpoint = process.env.OLAM_API_EMBED_ENDPOINT || "/api/embed";
	private model = process.env.OLAM_MODEL || "llama3";

	async generateEmbedding(text: string): Promise<number[]> {
		if (!text?.trim()) return [];

		const res = await axios.post(`${this.baseUrl}${this.embedEndpoint}`, {
			model: this.model,
			input: text,
		});

		return res.data?.embedding || res.data?.embeddings?.[0] || [];
	}
}
