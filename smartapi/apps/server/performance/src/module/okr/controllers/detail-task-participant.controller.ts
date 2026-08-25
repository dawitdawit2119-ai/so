import { DetailTaskParticipant } from "@/so/entities/performance/okr/detail-task-participant.entity";
import { DetailTaskParticipantRequestDto } from "../dtos/request/detail-task-participant.dto";
import { DetailTaskParticipantResponseDto } from "../dtos/response/detail-task-participant.dto";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { DetailTaskParticipantService } from "../services/detail-task-participant.service";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";

const options: TEntityCrudOptions = {
	createDto: DetailTaskParticipantRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_DETAIL_TASK],
	updateDto: DetailTaskParticipantRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_DETAIL_TASK],
	deletePermission: [EPerformancePermissionKey.DELETE_DETAIL_TASK],
	responseDto: DetailTaskParticipantResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_DETAIL_TASK],
	findAllPermission: [EPerformancePermissionKey.VIEW_DETAIL_TASK],
};

@Controller("detail-task-participants")
@ApiTags("OKR: Detail Task Participants")
@ApiBearerAuth()
export class DetailTaskParticipantController extends TExtraCrudController<DetailTaskParticipant>(
	options,
) {
	constructor(
		private readonly detailTaskParticipantService: DetailTaskParticipantService,
	) {
		super(detailTaskParticipantService);
	}
}
