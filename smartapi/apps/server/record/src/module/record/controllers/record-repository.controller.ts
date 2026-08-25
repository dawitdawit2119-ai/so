import { Record } from "@/so/entities/record/record/record.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ERecordPermissionKey } from "@/so/utils/enums/record/record.permission.enum";
import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { UnitRepositoryQueryDto } from "../dtos/unit-repository-query.dto";
import { RecordService } from "../services/record.service";

@ApiBearerAuth()
@ApiTags("Record Repository")
@Controller("record-repository")
export class RecordRepositoryController {
	constructor(private readonly recordService: RecordService) {}

	@Get("smart")
	@ApiPaginationQuery()
	@ApiOperation({ summary: "Get smart records for a unit (paginated)" })
	@UseGuards(PermissionGuard([ERecordPermissionKey.CAN_VIEW_ALL_RECORDS]))
	async getSmartRecords(
		@Query() { unitId }: UnitRepositoryQueryDto,
		@QueryParams() query: QueryParamsDto<Record>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.recordService.getSmartRecordsByUnit(unitId, query);
	}

	@Get("non-smart")
	@ApiPaginationQuery()
	@ApiOperation({ summary: "Get non-smart records for a unit (paginated)" })
	@UseGuards(PermissionGuard([ERecordPermissionKey.CAN_VIEW_ALL_RECORDS]))
	async getNonSmartRecords(
		@Query() { unitId }: UnitRepositoryQueryDto,
		@QueryParams() query: QueryParamsDto<Record>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.recordService.getNonSmartRecordsByUnit(unitId, query);
	}
}
