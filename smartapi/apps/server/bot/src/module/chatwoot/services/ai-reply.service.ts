import { Injectable } from "@nestjs/common";
import axios from "axios";
import { ChatwootMessageRepository } from "../repositories/chatwoot-message.repository";

@Injectable()
export class AiReplyService {
	private baseUrl = process.env.OLAM_API_BASE_URL || "http://localhost:11434";
	private completeEndpoint =
		process.env.OLAM_API_COMPLETE_ENDPOINT || "/api/generate";
	private model = process.env.OLAM_MODEL || "llama3";

	constructor(
		private readonly chatwootMessageRepository: ChatwootMessageRepository,
	) {}

	async findSimilarMessages(embedding: string) {
		return await this.chatwootMessageRepository.findSimilarMessages(embedding);
	}

	async generateAiReply(prompt: string): Promise<string> {
		try {
			const res = await axios.post(`${this.baseUrl}${this.completeEndpoint}`, {
				model: this.model,
				prompt,
				stream: false,
			});

			// Ollama returns either `response` or `output`
			const reply = res.data?.response || res.data?.output || "";
			return reply.trim();
		} catch (error) {
			console.error("AI Reply Error:", error.response?.data || error.message);
			return "Sorry, I couldn’t process your request right now.";
		}
	}
}
