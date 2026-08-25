import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateChatwootContactDto,
	UpdateChatwootContactDto,
} from "../dtos/chatwoot-contact.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { ChatwootContact } from "@/so/entities/chatwoot/chatwoot-contact.entity";
import { ChatwootContactService } from "../services/chatwoot-contact.service";

const options: TEntityCrudOptions = {
	createDto: CreateChatwootContactDto,
	updateDto: UpdateChatwootContactDto,
	isCreatePublic: true,
};

@Controller({ path: "chatwoot-contacts", version: "1" })
@ApiTags("Chatwoot: Contact")
@ApiBearerAuth()
export class ChatwootContactController extends TEntityCrudController<ChatwootContact>(
	options,
) {
	constructor(
		protected readonly ChatwootContactService: ChatwootContactService,
	) {
		super(ChatwootContactService);
	}
}
