import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateChatwootConversationDto,
	UpdateChatwootConversationDto,
} from "../dtos/chatwoot-conversation.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { ChatwootConversation } from "@/so/entities/chatwoot/chatwoot-conversation.entity";
import { ChatwootConversationService } from "../services/chatwoot-conversation.service";

const options: TEntityCrudOptions = {
	createDto: CreateChatwootConversationDto,
	updateDto: UpdateChatwootConversationDto,
	isCreatePublic: true,
};

@Controller({ path: "chatwoot-conversations", version: "1" })
@ApiTags("Chatwoot: Conversation")
@ApiBearerAuth()
export class ChatwootConversationController extends TEntityCrudController<ChatwootConversation>(
	options,
) {
	constructor(
		protected readonly ChatwootConversationService: ChatwootConversationService,
	) {
		super(ChatwootConversationService);
	}
}
