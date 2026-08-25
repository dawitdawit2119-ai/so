import {
	TExtraCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import {
	ForceDispatchDto,
	ForceSendToRoDto,
	RecordCollaboratorDto,
	RecordCollaboratorQueryParamsDto,
	SignRecordDto,
	UpdateAndSignCollaborationDto,
} from "../dtos/record-collaborator.dto";
import { RecordCollaboratorService } from "../services/record-collaborator.service";
import { RecordCollaborator } from "@/so/entities/record/record/record-collaborator.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordCollaborator" },
	createDto: RecordCollaboratorDto,
};

@Controller("record-collaborators")
@ApiTags("Record Collaborators")
@ApiBearerAuth()
export class RecordCollaboratorController extends TExtraCrudController<RecordCollaborator>(
	options,
) {
	constructor(
		protected readonly recordCollaboratorService: RecordCollaboratorService,
	) {
		super(recordCollaboratorService);
	}

	@Get("my-collaborations")
	@ApiPaginationQuery()
	async getMyCollaborations(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<RecordCollaborator>,
		@Query() collaboratorQuery: RecordCollaboratorQueryParamsDto,
	) {
		return await this.recordCollaboratorService.getTeamAssignedRecords(
			user,
			query,
			collaboratorQuery,
		);
	}

	@Patch("sign")
	@ApiBody({ type: SignRecordDto })
	@ActivityAudit({
		objectType: "RecordCollaborator",
		eventType: "record_collaborator.signed",
	})
	async signRecordCollaborator(
		@Body() dto: SignRecordDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<any> {
		return await this.recordCollaboratorService.acceptCollaborationAndSign(
			dto,
			user,
		);
	}

	@Patch("update-and-sign/:id")
	@ApiBody({ type: UpdateAndSignCollaborationDto })
	async updateAndSignCollaboration(
		@Param() idParamDto: IdParamDto,
		@Body() dto: UpdateAndSignCollaborationDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordCollaboratorService.updateAndSignCollaboration(
			idParamDto.id,
			dto,
			user,
		);
	}

	@Patch("force-dispatch")
	@ApiBody({ type: ForceDispatchDto })
	@ActivityAudit({
		objectType: "RecordCollaborator",
		eventType: "record_collaborator.force_dispatched",
	})
	async forceDispatch(
		@Body() dto: ForceDispatchDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<void> {
		return await this.recordCollaboratorService.forceDispatch(
			dto.recordId,
			user,
		);
	}

	@Patch("force-send-to-ro")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_TO_RO]))
	@ApiBody({ type: ForceSendToRoDto })
	@ActivityAudit({
		objectType: "RecordCollaborator",
		eventType: "record_collaborator.force_sent_to_ro",
	})
	async forceSendToRO(
		@Body() dto: ForceSendToRoDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordCollaboratorService.forceSendToRO(dto, user);
	}
}
