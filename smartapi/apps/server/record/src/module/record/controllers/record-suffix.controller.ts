import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	RecordPrefixParamDto,
	RecordSuffixDto,
} from "../dtos/record-suffix.dto";
import { RecordSuffix } from "@/so/entities/record/record/record-suffix.entity";
import { RecordSuffixService } from "../services/record-suffux.service";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordSuffix" },
	createDto: RecordSuffixDto,
};

@Controller("record-suffixes")
@ApiTags("Record Suffixes")
@ApiBearerAuth()
export class RecordSuffixController extends TExtraCrudController<RecordSuffix>(
	options,
) {
	constructor(protected readonly recordSuffixService: RecordSuffixService) {
		super(recordSuffixService);
	}

	@Get("/list/:unitId/:recordTypeKey")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllWithRecordTypeKey(
		@Param() param: RecordPrefixParamDto,
		@QueryParams() query: QueryParamsDto<RecordSuffix>,
	) {
		return await this.recordSuffixService.findAllWithKeys(
			param.unitId,
			false,
			param.recordTypeKey,
			query,
		);
	}

	@Get("/list/cc/:unitId/:recordTypeKey")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllCC(
		@Param() param: RecordPrefixParamDto,
		@QueryParams() query: QueryParamsDto<RecordSuffix>,
	) {
		return await this.recordSuffixService.findAllWithKeys(
			param.unitId,
			true,
			param.recordTypeKey,
			query,
		);
	}
}
