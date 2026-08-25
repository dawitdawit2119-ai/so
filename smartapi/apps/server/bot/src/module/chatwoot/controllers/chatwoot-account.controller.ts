import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateChatwootAccountDto,
	UpdateChatwootAccountDto,
} from "../dtos/chatwoot-account.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { ChatwootAccount } from "@/so/entities/chatwoot/chatwoot-account.entity";
import { ChatwootAccountService } from "../services/chatwoot-account.service";

const options: TEntityCrudOptions = {
	createDto: CreateChatwootAccountDto,
	updateDto: UpdateChatwootAccountDto,
	isCreatePublic: true,
};

@Controller({ path: "chatwoot-accounts", version: "1" })
@ApiTags("Chatwoot: Account")
@ApiBearerAuth()
export class ChatwootAccountController extends TEntityCrudController<ChatwootAccount>(
	options,
) {
	constructor(
		protected readonly ChatwootAccountService: ChatwootAccountService,
	) {
		super(ChatwootAccountService);
	}
}
