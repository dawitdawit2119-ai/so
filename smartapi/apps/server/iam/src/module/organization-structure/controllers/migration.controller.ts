import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import {
	BadRequestException,
	Controller,
	Get,
	Param,
	Post,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UnitDto } from "../dtos/unit.dto";
import { UnitService } from "../services/unit.service";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { GetOrgStrParam } from "../dtos/sharepoint.dto";
import { MigrationService } from "../services/migration.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { ActivityAudit } from "@/so/modules/mezgeb";

@Controller({ path: "migrate", version: "1" })
@ApiTags("Migrate")
@ApiBearerAuth()
@IsPublic()
export class MigrationController {
	constructor(private readonly migrationService: MigrationService) {}

	@Post("migrate-structure/:organizationUnit")
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.sharepoint_org_structure_migrated",
	})
	async migrateSharepointOrgStructure(@Param() getOrgStrParam: GetOrgStrParam) {
		return await this.migrationService.migrateStructureFromAD(
			getOrgStrParam.organizationUnit,
			"office",
		);
	}

	@Post("migrate-users/:organizationUnit/:defaultPassword")
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.users_migrated_from_ad",
	})
	async migrateUsersFromAD(
		@Param() getOrgStrParam: GetOrgStrParam,
		@Param("defaultPassword") defaultPassword: string,
	) {
		return await this.migrationService.migrateUsersFromAD({
			organizationUnit: getOrgStrParam.organizationUnit,
			organizationType: "office",
			defaultPassword,
		});
	}
}
