import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ChatParamsDto, CreateChatDto, UpdateChatDto } from "../dtos/chat.dto";
import { ChatService } from "../services/chat.service";
import { Chat } from "@/so/entities/chronicle/chat/chat.entity";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";

const options: TEntityCrudOptions = {
	createDto: CreateChatDto,
	updateDto: UpdateChatDto,
};

@Controller({ path: "chat", version: "1" })
@ApiTags("Chat: Chat")
@ApiBearerAuth()
export class ChatController extends TEntityCrudController<Chat>(options) {
	constructor(protected readonly chatService: ChatService) {
		super(chatService);
	}

	@Get()
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAll(
		@Query() query: ChatParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.chatService.findAll(query, user);
	}
}
