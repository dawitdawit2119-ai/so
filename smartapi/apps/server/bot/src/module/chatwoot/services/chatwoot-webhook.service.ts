import { HttpService } from "@nestjs/axios";
import { Injectable, Logger } from "@nestjs/common";
import { lastValueFrom } from "rxjs";
import {
	ChatwootWebhookDto,
	EChatwootEvent,
} from "../dtos/chatwoot-webhook.dto";
import { ChatwootMessageDto } from "../dtos/chatwoot-message.dto";
import { ChatwootMessageService } from "./chatwoot-message.service";
import { ChatwootConversationService } from "./chatwoot-conversation.service";
import { ChatwootConversationDto } from "../dtos/chatwoot-conversation.dto";
import { ChatwootMessageRepository } from "../repositories/chatwoot-message.repository";
import { AiReplyService } from "./ai-reply.service";

@Injectable()
export class ChatwootService {
	private readonly logger = new Logger(ChatwootService.name);
	private readonly baseUrl = process.env.CHATWOOT_BASE_URL;
	private readonly accountId = process.env.CHATWOOT_ACCOUNT_ID;
	private readonly apiKey = process.env.CHATWOOT_API_KEY;

	constructor(
		private readonly httpService: HttpService,
		private readonly chatwootMessageService: ChatwootMessageService,
		private readonly chatwootConversationService: ChatwootConversationService,
		private readonly chatwootMessageRepository: ChatwootMessageRepository,
		private readonly aiService: AiReplyService,
	) {}

	async processEvent(payload: ChatwootWebhookDto) {
		switch (payload.event) {
			case EChatwootEvent.MessageCreated:
				return this.handleMessageCreated(payload);
			case EChatwootEvent.MessageUpdated:
				return this.handleMessageUpdated(payload);
			case EChatwootEvent.ConversationStatusChanged:
				return this.handleConversationResolved(payload);
			default:
				return { status: "ignored" };
		}
	}

	private async handleMessageCreated(payload: ChatwootMessageDto) {
		const message =
			await this.chatwootMessageRepository.upsertMessageWithChildren(payload);
		const conversationId = payload.conversation?.chatwootId;
		const messageContent = payload.content;
		console.log(payload.messageType, conversationId, messageContent);

		if (
			payload.messageType === "incoming" &&
			conversationId &&
			messageContent
		) {
			const embedding = message.embedding;
			const similar = await this.aiService.findSimilarMessages(embedding);

			const context = similar
				.map(
					(m, i) =>
						`Q${i + 1}: ${m.question}\nA${i + 1}: ${m.answer || "(no answer found)"}`,
				)
				.join("\n");

			const prompt = `
				You are a helpful assistant.
				Use these previous Q&A pairs to help respond.

				${context}

				User: ${messageContent}
				Assistant:
			`;

			const aiReply = await this.aiService.generateAiReply(prompt);
			const response = await this.sendMessage(conversationId, aiReply);
			return response;
		}
	}

	private async handleMessageUpdated(payload: ChatwootMessageDto) {
		// await this.chatwootMessageService.upsertFromDto(payload, true);
	}

	private async handleConversationResolved(payload: ChatwootWebhookDto) {
		// console.log('Conversation resolved:', payload.conversation?.id);
	}

	async sendMessage(conversationId: number, content: string) {
		const url = `${this.baseUrl}/api/v1/accounts/${this.accountId}/conversations/${conversationId}/messages`;

		try {
			const response = await lastValueFrom(
				this.httpService.post(
					url,
					{
						content,
					},
					{
						headers: {
							api_access_token: this.apiKey,
							"Content-Type": "application/json",
						},
					},
				),
			);

			this.logger.log(
				`Sent message to conversation ${conversationId}: ${content}`,
			);
			return response.data;
		} catch (err: any) {
			this.logger.error(`Failed to send message: ${err.message}`, err.stack);
			throw err;
		}
	}

	private async post(url: string, payload: any) {
		try {
			const response = await lastValueFrom(
				this.httpService.post(`${this.baseUrl}/${url}`, payload, {
					headers: {
						api_access_token: this.apiKey,
						"Content-Type": "application/json",
						Accept: "application/json",
					},
				}),
			);
			return response.data;
		} catch (error: any) {
			this.logger.error(`Chatwoot request failed: ${error.message}`);
			return null;
		}
	}

	// Send options / input_select message
	async sendOptionsMessage(
		conversationId: number,
		message: string,
		items: any[],
	) {
		return this.post(
			`api/v1/accounts/${this.accountId}/conversations/${conversationId}/messages`,
			{
				content: message,
				content_type: "input_select",
				content_attributes: { items },
			},
		);
	}

	// Send form message
	async sendFormMessage(conversationId: number, message: string, items: any[]) {
		return this.post(
			`api/v1/accounts/${this.accountId}/conversations/${conversationId}/messages`,
			{
				content: message,
				message_type: 2,
				content_type: "form",
				content_attributes: { items },
			},
		);
	}

	// Send cards message
	async sendCardsMessage(
		conversationId: number,
		message: string,
		items: any[],
	) {
		return this.post(
			`api/v1/accounts/${this.accountId}/conversations/${conversationId}/messages`,
			{
				content: message,
				message_type: 2,
				content_type: "cards",
				content_attributes: { items },
			},
		);
	}

	// Handoff conversation (toggle status)
	async handoffConversation(
		accountId: number,
		conversationId: number,
		status: "open" | "resolved" = "open",
	) {
		return this.post(
			`api/v1/accounts/${accountId}/conversations/${conversationId}/toggle_status`,
			{ status },
		);
	}
}
