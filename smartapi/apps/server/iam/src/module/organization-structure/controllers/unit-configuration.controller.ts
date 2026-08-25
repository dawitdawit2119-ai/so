import { type TEntityCrudOptions } from "@/so/utils/crud/controllers/entity-crud.controller";
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	UseGuards,
} from "@nestjs/common";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { ApiTags } from "@nestjs/swagger";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { UnitConfigurationService } from "../services/unit-configuration.service";
import {
	AddExternalReferenceNumberDto,
	AddInternalMemoReferenceNumberDto,
	AddReferenceNumberPrefixDto,
	DeleteReferenceNumberDto,
	UnitConfigurationDto,
} from "../dtos/unit-configuration.dto";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "UnitConfiguration" },
	createDto: UnitConfigurationDto,
	updateDto: UnitConfigurationDto,
	createPermission: [EIamPermissionKey.CREATE_UNIT_CONFIGURATION],
	updatePermission: [EIamPermissionKey.UPDATE_UNIT_CONFIGURATION],
	deletePermission: [EIamPermissionKey.DELETE_UNIT_CONFIGURATION],
};

@Controller({ path: "unit-configurations", version: "1" })
@ApiTags("Unit Configurations")
export class UnitConfigurationController extends TExtraCrudController<UnitConfiguration>(
	options,
) {
	constructor(private readonly unitConfService: UnitConfigurationService) {
		super(unitConfService);
	}

	@Get("can-receive-complaint")
	@IsPublic()
	@ApiPaginationQuery()
	async findUnitsWithComplaintEnabled(
		@QueryParams() query: QueryParamsDto<UnitConfiguration>,
	) {
		return await this.unitConfService.findUnitsWithComplaintEnabled(query);
	}

	@Patch("add-external-reference-number-prefix/:id")
	@ActivityAudit({
		objectType: "UnitConfiguration",
		eventType: "unit_configuration.external_reference_prefix_added",
	})
	async addExternalReferenceNumberPrefix(
		@Param() param: IdParamDto,
		@Body() body: AddExternalReferenceNumberDto,
	) {
		return await this.unitConfService.addExternalReferenceNumberPrefix(
			param.id,
			body,
		);
	}

	@Patch("add-internal-memo-reference-number-prefix/:id")
	@ActivityAudit({
		objectType: "UnitConfiguration",
		eventType: "unit_configuration.internal_memo_prefix_added",
	})
	async addInternalMemoReferenceNumberPrefix(
		@Param() param: IdParamDto,
		@Body() body: AddInternalMemoReferenceNumberDto,
	) {
		return await this.unitConfService.addInternalMemoReferenceNumberPrefix(
			param.id,
			body,
		);
	}

	@Post(":id/reference-number")
	@UseGuards(PermissionGuard(options?.createPermission))
	@ActivityAudit({
		objectType: "UnitConfiguration",
		eventType: "unit_configuration.reference_number_created",
	})
	async createReferenceNumber(
		@Param() param: IdParamDto,
		@Body() body: AddReferenceNumberPrefixDto,
	) {
		return await this.unitConfService.addReferenceNumberPrefix(param.id, body);
	}

	@Get(":id/reference-number")
	@UseGuards(PermissionGuard(options?.createPermission))
	async getReferenceNumber(@Param() param: IdParamDto) {
		return await this.unitConfService.getReferenceNumber(param.id);
	}

	@Delete(":id/reference-number")
	@UseGuards(PermissionGuard(options?.deletePermission))
	@ActivityAudit({
		objectType: "UnitConfiguration",
		eventType: "unit_configuration.reference_number_deleted",
	})
	async deleteReferenceNumber(
		@Param() param: IdParamDto,
		@Body() body: DeleteReferenceNumberDto,
	) {
		return await this.unitConfService.deleteReferenceNumber(param.id, body);
	}
}
