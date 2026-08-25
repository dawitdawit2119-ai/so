import {
	TExtraCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { RecordTemplateService } from "../services/record-template.service";
import { RecordTemplate } from "@/so/entities/record/record/record-template.entity";
import {
	AdoptGlobalTemplateToUnitDto,
	GlobalRecordTemplateDto,
	RecordTemplateDto,
} from "../dtos/record-template.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordTemplate" },
	createDto: RecordTemplateDto,
};

@Controller("record-templates")
@ApiTags("Record Templates")
@ApiBearerAuth()
export class RecordTemplateController extends TExtraCrudController<RecordTemplate>(
	options,
) {
	constructor(protected readonly recordTemplateService: RecordTemplateService) {
		super(recordTemplateService);
	}

	@Post("global")
	@ActivityAudit({
		objectType: "RecordTemplate",
		eventType: "record_template.global_created",
	})
	async createGlobalTemplate(
		@Body() body: GlobalRecordTemplateDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordTemplateService.createGlobal(body, user);
	}

	@Post("global/delegation")
	@ActivityAudit({
		objectType: "RecordTemplate",
		eventType: "record_template.global_created_by_delegation",
	})
	async createGlobalTemplateByDelegation(
		@Body() body: GlobalRecordTemplateDto,
	) {
		body.key = "delegation";
		return await this.recordTemplateService.createGlobal(body, null);
	}

	@Patch("global/:id")
	@ActivityAudit({
		objectType: "RecordTemplate",
		eventType: "record_template.global_updated",
	})
	async updateGlobalTemplate(
		@Param("id") id: string,
		@Body() body: GlobalRecordTemplateDto,
	) {
		return await this.recordTemplateService.updateGlobal(id, body);
	}

	@Get("global")
	async getGlobalTemplates(
		@QueryParams() query: QueryParamsDto<RecordTemplate>,
	) {
		return await this.recordTemplateService.findAllGlobal(query);
	}

	@Post("adopt-to-unit")
	@ActivityAudit({
		objectType: "RecordTemplate",
		eventType: "record_template.adopted_to_unit",
	})
	async adoptGlobalTemplateToUnit(
		@Body() body: AdoptGlobalTemplateToUnitDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordTemplateService.adoptGlobalTemplateToUnit(
			{
				templateId: body.templateId,
				footerId: body.footerId,
				headerId: body.headerId,
			},
			user,
		);
	}
}
