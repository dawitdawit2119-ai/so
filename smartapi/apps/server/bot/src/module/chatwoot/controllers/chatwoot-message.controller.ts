import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateChatwootMessageDto,
	UpdateChatwootMessageDto,
} from "../dtos/chatwoot-message.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { ChatwootMessage } from "@/so/entities/chatwoot/chatwoot-message.entity";
import { ChatwootMessageService } from "../services/chatwoot-message.service";

const options: TEntityCrudOptions = {
	createDto: CreateChatwootMessageDto,
	updateDto: UpdateChatwootMessageDto,
	isCreatePublic: true,
};

@Controller({ path: "chatwoot-messages", version: "1" })
@ApiTags("Chatwoot: Message")
@ApiBearerAuth()
export class ChatwootMessageController extends TEntityCrudController<ChatwootMessage>(
	options,
) {
	constructor(
		protected readonly ChatwootMessageService: ChatwootMessageService,
	) {
		super(ChatwootMessageService);
	}
}
