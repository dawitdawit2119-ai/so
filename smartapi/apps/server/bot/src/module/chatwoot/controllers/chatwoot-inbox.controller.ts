import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateChatwootInboxDto,
	UpdateChatwootInboxDto,
} from "../dtos/chatwoot-inbox.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { ChatwootInbox } from "@/so/entities/chatwoot/chatwoot-inbox.entity";
import { ChatwootInboxService } from "../services/chatwoot-inbox.service";

const options: TEntityCrudOptions = {
	createDto: CreateChatwootInboxDto,
	updateDto: UpdateChatwootInboxDto,
	isCreatePublic: true,
};

@Controller({ path: "chatwoot-inboxs", version: "1" })
@ApiTags("Chatwoot: Inbox")
@ApiBearerAuth()
export class ChatwootInboxController extends TEntityCrudController<ChatwootInbox>(
	options,
) {
	constructor(protected readonly ChatwootInboxService: ChatwootInboxService) {
		super(ChatwootInboxService);
	}
}
