import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Put,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	ReplaceRecordSendingRulesDto,
	UpdateRecordSendingRuleDto,
} from "../dtos/record-sending-rule.dto";
import { RecordSendingPolicyService } from "../services/record-sending-policy.service";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";

@Controller({ path: "record-sending-rules", version: "1" })
@ApiTags("Record Sending Rules")
@ApiBearerAuth()
export class RecordSendingRuleController {
	constructor(private readonly policyService: RecordSendingPolicyService) {}

	@Get()
	getRules(@CurrentUser() user: TCurrentUser) {
		return this.policyService.getRules(user.employee.unitId);
	}

	@Get("capabilities/:recordType")
	getCapabilities(
		@CurrentUser() user: TCurrentUser,
		@Param("recordType") recordType: ERecordType,
	) {
		return this.policyService.getCapabilities(
			user.employee.unitId,
			user.employee.position.positionType?.id,
			user.employee.position.id,
			recordType,
		);
	}

	@Put()
	@UseGuards(PermissionGuard([EPermissionKey.CAN_MANAGE_SETTINGS]))
	replaceRules(
		@CurrentUser() user: TCurrentUser,
		@Body() dto: ReplaceRecordSendingRulesDto,
	) {
		return this.policyService.replaceRules(user.employee.unitId, dto);
	}

	@Delete(":id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_MANAGE_SETTINGS]))
	deleteRule(@CurrentUser() user: TCurrentUser, @Param() param: IdParamDto) {
		return this.policyService.deleteRule(user.employee.unitId, param.id);
	}

	@Patch(":id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_MANAGE_SETTINGS]))
	updateRule(
		@CurrentUser() user: TCurrentUser,
		@Param() param: IdParamDto,
		@Body() dto: UpdateRecordSendingRuleDto,
	) {
		return this.policyService.updateRule(user.employee.unitId, param.id, dto);
	}
}
