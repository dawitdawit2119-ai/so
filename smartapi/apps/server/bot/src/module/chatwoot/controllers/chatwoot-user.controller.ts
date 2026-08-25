import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateChatwootUserDto,
	UpdateChatwootUserDto,
} from "../dtos/chatwoot-user.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { ChatwootUser } from "@/so/entities/chatwoot/chatwoot-user.entity";
import { ChatwootUserService } from "../services/chatwoot-user.service";

const options: TEntityCrudOptions = {
	createDto: CreateChatwootUserDto,
	updateDto: UpdateChatwootUserDto,
	isCreatePublic: true,
};

@Controller({ path: "chatwoot-users", version: "1" })
@ApiTags("Chatwoot: User")
@ApiBearerAuth()
export class ChatwootUserController extends TEntityCrudController<ChatwootUser>(
	options,
) {
	constructor(protected readonly ChatwootUserService: ChatwootUserService) {
		super(ChatwootUserService);
	}
}
