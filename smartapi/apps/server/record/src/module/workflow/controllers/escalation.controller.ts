import { Controller, Param, Patch, Post } from "@nestjs/common";
import { EscalationService } from "../services/escalation.service";
import { Cron, CronExpression } from "@nestjs/schedule";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ActivityAudit } from "@/so/modules/mezgeb";

@Controller({ path: "escalation", version: "1" })
@ApiTags("Escalation")
@ApiBearerAuth()
export class EscalationController {
	constructor(private readonly escalationService: EscalationService) {}

	@Cron(CronExpression.EVERY_HOUR)
	async handleEscalation() {
		await this.escalationService.escalateRecords();
	}

	@Patch("escalate-record/:id")
	@ActivityAudit({ objectType: "Record", eventType: "record.escalated" })
	async escalateRecord(@Param() param: IdParamDto) {
		return await this.escalationService.escalateRecord(param.id);
	}
}
