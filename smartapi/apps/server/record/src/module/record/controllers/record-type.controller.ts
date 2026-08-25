import {
	TEntityCrudOptions,
	TEntityCrudController,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller, Get } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { RecordTypeDto } from "../dtos/record-type.dto";
import { RecordTypeService } from "../services/record-type.service";
import { RecordType } from "@/so/entities/record/record/record-type.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

const options: TEntityCrudOptions = {
	createDto: RecordTypeDto,
};

@Controller("record-types")
@ApiTags("Record Types")
@ApiBearerAuth()
export class RecordTypeController {
	constructor(protected readonly recordTypeService: RecordTypeService) {}

	@Get("")
	async getAllRecordTypes(@CurrentUser() user: TCurrentUser) {
		return this.recordTypeService.getAllRecordTypes(user);
	}
}
