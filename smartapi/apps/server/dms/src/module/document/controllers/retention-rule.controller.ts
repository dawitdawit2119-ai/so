import { RetentionRule } from "@/so/entities/dms/retention.entity";
import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import { Controller } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateRetentionPolicyDto,
	UpdateRetentionPolicyDto,
} from "../dtos/retention.dto";
import { FolderService } from "../services/folder.service";
import { RetentionRuleService } from "../services/retention-rule.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RetentionRule" },
	createDto: CreateRetentionPolicyDto,
	updateDto: UpdateRetentionPolicyDto,
	createPermission: [EDmsPermissionKey.CREATE_RETENTION_POLICY],
	updatePermission: [EDmsPermissionKey.UPDATE_RETENTION_POLICY],
	deletePermission: [EDmsPermissionKey.DELETE_RETENTION_POLICY],
};

@Controller({ path: "retention-rules", version: "1" })
@ApiTags("Retention Rules")
@ApiBearerAuth()
export class RetentionRuleController extends TEntityCrudController<RetentionRule>(
	options,
) {
	constructor(private readonly retentionRuleService: RetentionRuleService) {
		super(retentionRuleService);
	}

	@Cron(CronExpression.EVERY_DAY_AT_6AM)
	async removeExpiredDocuments() {
		return this.retentionRuleService.removeExpiredDocuments();
	}
}
