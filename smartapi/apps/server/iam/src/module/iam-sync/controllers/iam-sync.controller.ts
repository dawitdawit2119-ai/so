import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { IamSyncDto } from "../dtos/iam-sync.dto";
import { IamSyncService } from "../services/iam-sync.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

@Controller({ path: "iam-sync", version: "1" })
@ApiTags("IAM Sync")
@ApiBearerAuth()
export class IamSyncController {
	constructor(private readonly iamSyncService: IamSyncService) {}

	@Post()
	@IsPublic()
	// @UseGuards(PermissionGuard([EPermissionKey.CAN_MANAGE_SETTINGS]))
	@ApiOperation({
		summary:
			"Pull IAM users and authorization relations from another application database",
		description:
			"Reads from the database described in the payload and upserts non-employee IAM users, credentials, verification and session records, account configuration, roles, applications, and their join tables into this application's own database. Employee, organization, unit, and position data are excluded.",
	})
	async sync(@Body() payload: IamSyncDto) {
		return this.iamSyncService.sync(payload);
	}
}
