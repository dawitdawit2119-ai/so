import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateChatwootContactInboxDto,
	UpdateChatwootContactInboxDto,
} from "../dtos/chatwoot-contact-inbox.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { ChatwootContactInbox } from "@/so/entities/chatwoot/chatwoot-contact-inbox.entity";
import { ChatwootContactInboxService } from "../services/chatwoot-contact-inbox.service";

const options: TEntityCrudOptions = {
	createDto: CreateChatwootContactInboxDto,
	updateDto: UpdateChatwootContactInboxDto,
	isCreatePublic: true,
};

@Controller({ path: "chatwoot-contactinboxs", version: "1" })
@ApiTags("Chatwoot: Contact Inbox")
@ApiBearerAuth()
export class ChatwootContactInboxController extends TEntityCrudController<ChatwootContactInbox>(
	options,
) {
	constructor(
		protected readonly ChatwootContactInboxService: ChatwootContactInboxService,
	) {
		super(ChatwootContactInboxService);
	}
}
