import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CreateContactDto, UpdateContactDto } from "../dtos/contact.dto";
import { Contact } from "@/so/entities/cms/contact.entity";
import { ContactService } from "../services/contact.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateContactDto,
	updateDto: UpdateContactDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "contacts", version: "1" })
@ApiTags("CMS: Contact")
export class ContactController extends TEntityCrudController<Contact>(options) {
	constructor(private readonly contactService: ContactService) {
		super(contactService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.contactService.findAll(query);
	}
}
