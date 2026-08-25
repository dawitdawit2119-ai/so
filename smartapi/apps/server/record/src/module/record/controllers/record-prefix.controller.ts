import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { RecordPrefixService } from "../services/record-prefix.service";
import {
	RecordPrefixDto,
	RecordPrefixQueryParamDto,
} from "../dtos/record-prefix.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import {
	PositionReferenceParamDto,
	RecordPrefixParamDto,
	RecordPrefixWithTagsParamDto,
} from "../dtos/record-suffix.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordPrefix" },
	createDto: RecordPrefixDto,
};

@Controller("record-prefixes")
@ApiTags("Record Prefixes")
@ApiBearerAuth()
export class RecordPrefixController extends TExtraCrudController<RecordPrefix>(
	options,
) {
	constructor(protected readonly recordPrefixService: RecordPrefixService) {
		super(recordPrefixService);
	}

	@Get("/list/:unitId/:recordTypeKey")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllWithRecordTypeKey(
		@Param() param: RecordPrefixParamDto,
		@QueryParams() query: RecordPrefixQueryParamDto,
		@Query() _query: RecordPrefixQueryParamDto,
	) {
		return await this.recordPrefixService.findAllWithKeys(
			param.unitId,
			false,
			param.recordTypeKey,
			query,
		);
	}

	@Get("/list/:unitId/by-tag/:recordTagId")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllWithRecordTagId(
		@Param() param: RecordPrefixWithTagsParamDto,
		@QueryParams() query: RecordPrefixQueryParamDto,
		@Query() _query: RecordPrefixQueryParamDto,
	) {
		return await this.recordPrefixService.findAllWithTags(
			param.unitId,
			param.recordTagId,
			query,
		);
	}

	@Get("/list/cc/:unitId/:recordTypeKey")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllCC(
		@Param() param: RecordPrefixParamDto,
		@QueryParams() query: RecordPrefixQueryParamDto,
		@Query() _query: RecordPrefixQueryParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordPrefixService.findAllWithKeys(
			param.unitId,
			true,
			param.recordTypeKey,
			query,
		);
	}

	@Get("/list/by-position/:unitId/position/:positionId")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllByPosition(
		@Param() param: PositionReferenceParamDto,
		@QueryParams() query: RecordPrefixQueryParamDto,
		@Query() _query: RecordPrefixQueryParamDto,
	) {
		query.positionId = param.positionId;
		return await this.recordPrefixService.findAllWithKeys(
			param.unitId,
			undefined,
			undefined,
			query,
		);
	}

	@Get("/list/by-position/:unitId/:recordTypeKey")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllByPositionWithKey(
		@Param() param: PositionReferenceParamDto,
		@QueryParams() query: RecordPrefixQueryParamDto,
		@Query() _query: RecordPrefixQueryParamDto,
	) {
		query.positionId = query.positionId ?? _query.positionId;
		return await this.recordPrefixService.findAllWithKeyByPosition(
			param.unitId,
			undefined,
			param.recordTypeKey,
			query,
		);
	}
}
