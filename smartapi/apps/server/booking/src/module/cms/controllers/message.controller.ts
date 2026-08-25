import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CreateMessageDto, UpdateMessageDto } from "../dtos/message.dto";
import { Message } from "@/so/entities/cms/message.entity";
import { MessageService } from "../services/message.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateMessageDto,
	updateDto: UpdateMessageDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "messages", version: "1" })
@ApiTags("CMS: Message")
export class MessageController extends TEntityCrudController<Message>(options) {
	constructor(private readonly messageService: MessageService) {
		super(messageService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.messageService.findAll(query);
	}
}
