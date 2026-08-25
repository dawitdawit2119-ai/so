import { GoalParticipant } from "@/so/entities/performance/okr/goal-participant.entity";
import { GoalParticipantRequestDto } from "../dtos/request/goal-participant.dto";
import { GoalParticipantResponseDto } from "../dtos/response/goal-participant.dto";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { GoalParticipantService } from "../services/goal-participant.service";

const options: TEntityCrudOptions = {
	createDto: GoalParticipantRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_GOAL],
	updateDto: GoalParticipantRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_GOAL],
	deletePermission: [EPerformancePermissionKey.DELETE_GOAL],
	responseDto: GoalParticipantResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_GOAL],
	findAllPermission: [EPerformancePermissionKey.VIEW_GOAL],
};

@Controller("goal-participants")
@ApiTags("OKR: Goal Participants")
@ApiBearerAuth()
export class GoalParticipantController extends TExtraCrudController<GoalParticipant>(
	options,
) {
	constructor(private readonly goalParticipantService: GoalParticipantService) {
		super(goalParticipantService);
	}
}
