import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller } from "@nestjs/common";
import type { Application } from "@/so/entities/iam/user/application.entity";
import { ApplicationService } from "../services/application.service";
import { ApiTags } from "@nestjs/swagger";
import {
	CreateApplicationDto,
	UpdateApplicationDto,
} from "../dtos/application.dto";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Application" },
	createDto: CreateApplicationDto,
	updateDto: UpdateApplicationDto,
};

@Controller({ path: "applications", version: "1" })
@ApiTags("Applications")
export class ApplicationController extends TEntityCrudController<Application>(
	options,
) {
	constructor(private readonly applicationService: ApplicationService) {
		super(applicationService);
	}
}
