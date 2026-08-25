import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from "@nestjs/swagger";
import { MigrationService } from "src/utils/template/service/migration.service";
import {
	CreateIncomingDto,
	CreatePositionsFromArrayDto,
	CreateUserDto,
	CreateUsersFromArrayDto,
	FileInfoMigrationDto,
	MigrateIamOrganizationDto,
	MigrateOrganizationFilesDto,
	RecordMigrationDto,
} from "../dtos/migration.dto";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ApiKeyGuard } from "@/so/modules/auth/services/api-key.guard";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { ActivityAudit } from "@/so/modules/mezgeb";
@Controller("record-migrations")
@ApiTags("Record Migrations")
@ApiBearerAuth()
export class RecordMigrationController {
	constructor(protected readonly recordContentService: MigrationService) {}

	@Post("migrate-iam-organization")
	@IsPublic()
	// @UseGuards(ApiKeyGuard())
	@ApiBody({ type: MigrateIamOrganizationDto })
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.iam_organization_migrated",
	})
	async migrateIamOrganization(@Body() dto: MigrateIamOrganizationDto) {
		return await this.recordContentService.migrateIamOrganization(dto);
	}

	@Post("migrate-record-organization")
	@IsPublic()
	// @UseGuards(ApiKeyGuard())
	@ApiBody({ type: MigrateIamOrganizationDto })
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.record_organization_migrated",
	})
	async migrateRecordOrganization(@Body() dto: MigrateIamOrganizationDto) {
		return await this.recordContentService.migrateOrgRecords(dto);
	}

	@Post("migrate-iam-organization-files")
	@IsPublic()
	@ApiBody({ type: MigrateOrganizationFilesDto })
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.iam_organization_files_migrated",
	})
	async migrateIamOrganizationFiles(@Body() dto: MigrateOrganizationFilesDto) {
		return await this.recordContentService.migrateIamOrganizationFiles(dto);
	}

	@Post("migrate-record-organization-files")
	@IsPublic()
	@ApiBody({ type: MigrateOrganizationFilesDto })
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.record_organization_files_migrated",
	})
	async migrateRecordOrganizationFiles(
		@Body() dto: MigrateOrganizationFilesDto,
	) {
		return await this.recordContentService.migrateRecordOrganizationFiles(dto);
	}

	@Post("migrate-org-records")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	@ApiBody({ type: MigrateIamOrganizationDto })
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.org_records_migrated",
	})
	async migrateOrgRecords(@Body() dto: MigrateIamOrganizationDto) {
		return await this.recordContentService.migrateOrgRecords(dto);
	}

	@Post("migrate-records")
	@ApiBody({ type: RecordMigrationDto })
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.records_migrated",
	})
	async migrateRecords(@Body() record: RecordMigrationDto) {
		return await this.recordContentService.migrateRecords(record);
	}

	@Post("migrate-incoming-instances")
	@ApiBody({ type: CreateIncomingDto })
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.incoming_instances_migrated",
	})
	async migrateIncomingInstances(@Body() record: CreateIncomingDto) {
		return await this.recordContentService.migrateIncomingInstances(record);
	}

	@Get("failed-migrations")
	@ApiQuery({
		name: "page",
		type: Number,
		required: false,
		description: "The page number for pagination",
		example: 0,
	})
	@ApiQuery({
		name: "limit",
		type: Number,
		required: false,
		description: "The maximum number of records per page",
		example: 10,
	})
	@ApiQuery({
		name: "endpoint",
		type: String,
		required: false,
		description: "The endpoint identifier for filtering migrations",
	})
	async getFailedMigraitons(
		@Query("page") page: number = 0,
		@Query("limit") limit: number = 10,
		@Query("endpoint") endpoint?: string,
	) {
		return await this.recordContentService.getFailedMigrations({
			page,
			limit,
			endpoint,
		});
	}

	// @Get("failed-migration-ids")
	@Get("failed-migration-ids")
	async getFailedMigrationIds(
		@Query("page") page: number = 0,
		@Query("limit") limit: number = 10,
		@Query("endpoint") endpoint?: string,
	) {
		return await this.recordContentService.getFailedMigrationIds({
			page,
			limit,
			endpoint,
		});
	}

	@Patch("migrate-file-info/:id")
	@ApiBody({ type: FileInfoMigrationDto })
	@ActivityAudit({
		objectType: "Migration",
		eventType: "migration.file_info_migrated",
	})
	async migrateFileInfo(
		@Body() record: FileInfoMigrationDto,
		@Param() idParamDto: any,
	) {
		return await this.recordContentService.migrateRecordFileInfo(
			idParamDto.id,
			record,
		);
	}

	// @Get("run-sql")
	// @ApiQuery({
	// 	name: "query",
	// 	type: String,
	// 	required: true,
	// 	description: "The SQL query to be executed",
	// 	example: "SELECT * FROM users;",
	// })
	// @IsPublic()
	// @UseGuards(ApiKeyGuard())
	async runSql(@Query("query") query: string | string[]) {
		return await this.recordContentService.runQuery(query);
	}

	// @Get("create-failed-positions/:unitKey")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	async createFailedPositions(@Param("unitKey") unitKey: string) {
		return await this.recordContentService.createFailedRecordsPosition(unitKey);
	}

	@Get("migration-analysis/:unitKey")
	async migrationAnalysis(@Param("unitKey") unitKey: string) {
		return await this.recordContentService.getMigrationAnalysis(unitKey);
	}

	@Get("get-failed-positions/:unitKey")
	async getFailedPositions(@Param("unitKey") unitKey: string) {
		return await this.recordContentService.getFailedRecordsPosition(unitKey);
	}

	// @Get("create-failed-users/:unitKey")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	async createFailedUsers(@Param("unitKey") unitKey: string) {
		return await this.recordContentService.createFailedRecordsUsers(unitKey);
	}

	@Post("get-failed-user-positions/:unitKey")
	@ApiBody({})
	async getFailed(@Param("unitKey") unitKey: string, @Body() body: any) {
		return await this.recordContentService.getFailedPositionsAndUsers(
			unitKey,
			body,
		);
	}

	// @Post("create-users")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	@ApiBody({ type: CreateUsersFromArrayDto })
	async createUsers(@Body() body: CreateUsersFromArrayDto) {
		return await this.recordContentService.createUsers(
			body.unitKey,
			body.positionId,
			body.users,
		);
	}

	// @Post("create-positions")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	@ApiBody({ type: CreatePositionsFromArrayDto })
	async createPositions(@Body() body: CreatePositionsFromArrayDto) {
		return await this.recordContentService.createPositions(
			body.unitKey,
			body.positionId,
			body.positions,
		);
	}

	// @Get("run-failed-migrations")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	async runFailedMigrations() {
		return await this.recordContentService.reRunFailedMigrations();
	}

	// @Patch("upload/:unitKey")
	@ApiBody({ type: CreateUserDto })
	async createMockUsers(
		@Body() record: CreateUserDto[],
		@Param("unitKey") unitKey: string,
	) {
		return await this.recordContentService.createMockUsersFromAD(
			unitKey,
			record,
		);
	}
}
