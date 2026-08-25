import { Controller, Post, Body, Logger, UsePipes } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from "@nestjs/swagger";
import { ChatwootService } from "../services/chatwoot-webhook.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	ChatwootEventDtoMap,
	ChatwootWebhookDto,
} from "../dtos/chatwoot-webhook.dto";
import { PolymorphicValidationPipe } from "../pipe/polymorphic-validation-pipe";

@ApiTags("Chatwoot Bot Webhook")
@Controller("webhook")
export class ChatwootController {
	private readonly logger = new Logger(ChatwootController.name);
	constructor(private readonly chatwootService: ChatwootService) {}

	@Post()
	@IsPublic()
	@ApiOperation({ summary: "Receive messages from Chatwoot" })
	@UsePipes(new PolymorphicValidationPipe("event", ChatwootEventDtoMap))
	@ApiResponse({ status: 200, description: "Message processed successfully" })
	async handleWebhook(@Body() body: ChatwootWebhookDto) {
		this.chatwootService.processEvent(body);
		return { status: "ok" };
	}
}
