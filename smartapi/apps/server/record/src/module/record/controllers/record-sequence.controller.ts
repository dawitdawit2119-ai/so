import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import {
	Body,
	Controller,
	Get,
	Param,
	Put,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	RecordSequenceListParamDto,
	RecordSequenceListQueryDto,
	RecordSequenceParamDto,
	UpdateRecordSequenceDto,
} from "../dtos/record-sequence.dto";
import { RecordSequenceService } from "../services/record-sequence.service";

@Controller("record-sequences")
@ApiTags("Record Sequences")
@ApiBearerAuth()
export class RecordSequenceController {
	constructor(private readonly recordSequenceService: RecordSequenceService) {}

	@Get("list/:unitId")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.CAN_MANAGE_RECORD_SEQUENCE]))
	async list(
		@Param() param: RecordSequenceListParamDto,
		@QueryParams() query: RecordSequenceListQueryDto,
		@Query() _query: RecordSequenceListQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordSequenceService.list(user, param.unitId, query);
	}

	@Put(":recordSequenceId")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_MANAGE_RECORD_SEQUENCE]))
	async update(
		@Param() param: RecordSequenceParamDto,
		@Body() body: UpdateRecordSequenceDto,
		@CurrentUser() user: TCurrentUser,
	) {
		await validateDto(UpdateRecordSequenceDto, body);
		return await this.recordSequenceService.update(
			user,
			param.recordSequenceId,
			body,
		);
	}
}
