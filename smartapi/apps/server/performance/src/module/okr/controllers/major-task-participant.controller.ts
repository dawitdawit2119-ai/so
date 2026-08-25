import { MajorTaskParticipant } from "@/so/entities/performance/okr/major-task-participant.entity";
import { MajorTaskParticipantRequestDto } from "../dtos/request/major-task-participant.dto";
import { MajorTaskParticipantResponseDto } from "../dtos/response/major-task-participant.dto";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Inject } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { MajorTaskParticipantService } from "../services/major-task-participant.service";

const options: TEntityCrudOptions = {
	createDto: MajorTaskParticipantRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_MAJOR_TASK],
	updateDto: MajorTaskParticipantRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_MAJOR_TASK],
	deletePermission: [EPerformancePermissionKey.DELETE_MAJOR_TASK],
	responseDto: MajorTaskParticipantResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_MAJOR_TASK],
	findAllPermission: [EPerformancePermissionKey.VIEW_MAJOR_TASK],
};

@Controller("major-task-participants")
@ApiTags("OKR: Major Task Participants")
@ApiBearerAuth()
export class MajorTaskParticipantController extends TExtraCrudController<MajorTaskParticipant>(
	options,
) {
	constructor(
		private readonly majorTaskParticipantService: MajorTaskParticipantService,
	) {
		super(majorTaskParticipantService);
	}
}
