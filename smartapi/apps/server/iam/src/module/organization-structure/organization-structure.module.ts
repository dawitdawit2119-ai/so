import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "@/so/entities/iam/user/user.entity";
import { OrganizationTypeController } from "./controllers/organization-type.controller";
import { DefaultUnitController } from "./controllers/default-unit.controller";
import { DefaultPositionController } from "./controllers/default-position.controller";
import { OrganizationController } from "./controllers/organization.controller";
import { UnitController } from "./controllers/unit.controller";
import { OrganizationTypeService } from "./services/organization-type.service";
import { DefaultUnitService } from "./services/default-unit.service";
import { DefaultPositionService } from "./services/default-position.service";
import { OrganizationService } from "./services/organization.service";
import { UnitService } from "./services/unit.service";
import { OrganizationTypeRepository } from "./repositories/organization-type.repository";
import { DefaultUnitRepository } from "./repositories/default-unit.repository";
import { DefaultPositionRepository } from "./repositories/default-position.repository";
import { OrganizationRepository } from "./repositories/organization.repository";
import { UnitRepository } from "./repositories/unit.repository";
import { PositionController } from "./controllers/position.controller";
import { EmployeeController } from "./controllers/employee.controller";
import { PositionService } from "./services/position.service";
import { EmployeeService } from "./services/employee.service";
import { PositionRepository } from "./repositories/position.repository";
import { EmployeeRepository } from "./repositories/employee.repository";
import { HttpModule } from "@nestjs/axios";
import { UserRepository } from "../user/repositories/user.repository";
import { MigrationService } from "./services/migration.service";
import { MigrationController } from "./controllers/migration.controller";
import { MigrationRepository } from "./repositories/migration.repository";
import { EmployeePositionController } from "./controllers/employee-position.controller";
import { EmployeePositionService } from "./services/employee-position.service";
import { EmployeePositionRepository } from "./repositories/employee-position.repository";
import { ProjectController } from "./controllers/project.controller";
import { ProjectService } from "./services/project.service";
import { ProjectRepository } from "./repositories/project.repository";
import { AuthRepository } from "../auth/repositories/auth.repository";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { PositionPermissionController } from "./controllers/position-permission.controller";
import { PositionPermissionService } from "./services/position-permission.service";
import { PositionPermissionRepository } from "./repositories/position-permission.repository";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { EmployeePositionChangeRequest } from "@/so/entities/iam/organization-structure/employee-position-change-request.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { EmployeePositionChangeRequestController } from "./controllers/employee-position-change-request.controller";
import { EmployeePositionChangeRequestService } from "./services/employee-position-change-request.service";
import { EmployeePositionChangeRequestRepository } from "./repositories/employee-position-change-request.repository";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { OrganizationType } from "@/so/entities/iam/organization-structure/organization-type.entity";
import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { PositionPermission } from "@/so/entities/iam/organization-structure/position-permission.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { Project } from "@/so/entities/iam/organization-structure/project.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { PositionTypePermission } from "@/so/entities/iam/organization-structure/position-type-permission.entity";
import { PositionPositionType } from "@/so/entities/iam/organization-structure/position-position-type.entity";
import { PositionTypePermissionController } from "./controllers/position-type-permission.controller";
import { PositionPositionTypeController } from "./controllers/position-position-type.controller";
import { PositionTypeController } from "./controllers/position-type.controller";
import { PositionTypePermissionService } from "./services/position-type-permission.service";
import { PositionPositionTypeService } from "./services/position-position-type.service";
import { PositionTypeService } from "./services/position-type.service";
import { PositionTypeRepository } from "./repositories/position-type.repository";
import { PositionTypePermissionRepository } from "./repositories/position-type-permission.repository";
import { PositionPositionTypeRepository } from "./repositories/position-position-type.repository";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { UnitConfigurationController } from "./controllers/unit-configuration.controller";
import { UnitConfigurationService } from "./services/unit-configuration.service";
import { UnitConfigurationRepository } from "./repositories/unit-configuration.repository";
import { SuperUnitConfiguration } from "@/so/entities/iam/organization-structure/super-unit-configuration.entity";
import { SuperUnitConfigurationController } from "./controllers/super-unit-configuration.controller";
import { SuperUnitConfigurationService } from "./services/super-unit-configuration.service";
import { SuperUnitConfigurationRepository } from "./repositories/super-unit-configuration.repository";
import { PositionConfiguration } from "@/so/entities/iam/organization-structure/position-configuration.entity";
import { PositionConfigurationController } from "./controllers/position-configuration.controller";
import { PositionConfigurationService } from "./services/position-configuration.service";
import { PositionConfigurationRepository } from "./repositories/position-configuration.repository";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { OrganizationConfigurationRepository } from "./repositories/organization-configuration.repository";
import { OrganizationConfigurationService } from "./services/organization-configuration.service";
import { OrganizationConfigurationController } from "./controllers/organization-configuration.controller";
import { OrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-configuration.entity";
import { GlobalUnitConfiguration } from "@/so/entities/iam/organization-structure/unit-global-configuration.entity";
import { GlobalOrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-global-configuration.entity";
import { GlobalOrganizationConfigurationController } from "./controllers/organization-global-configuration.controller";
import { GlobalUnitConfigurationController } from "./controllers/unit-global-configuration.controller";
import { GlobalOrganizationConfigurationService } from "./services/organization-global-configuration.service";
import { GlobalUnitConfigurationService } from "./services/unit-global-configuration.service";
import { GlobalUnitConfigurationRepository } from "./repositories/unit-global-configuration.repository";
import { GlobalOrganizationConfigurationRepository } from "./repositories/organization-global-configuration.repository";
import { PositionTypeConfiguration } from "@/so/entities/iam/organization-structure/position-type-configuration.entity";
import { PositionTypeConfigurationController } from "./controllers/position-type-configuration.controller";
import { PositionTypeConfigurationService } from "./services/position-type-configuration.service";
import { PositionTypeConfigurationRepository } from "./repositories/position-type-configuration.repository";
import { DefaultUnit } from "@/so/entities/iam/organization-structure/default-unit.entity";
import { DefaultPosition } from "@/so/entities/iam/organization-structure/default-position.entity";
import { OrganizationSetting } from "@/so/entities/iam/organization-structure/organization-setting.entity";
import { OrganizationSettingController } from "./controllers/organization-setting.controller";
import { OrganizationSettingService } from "./services/organization-setting.service";
import { OrganizationSettingRepository } from "./repositories/organization-setting.repository";
import { UnitSetting } from "@/so/entities/iam/organization-structure/unit-setting.entity";
import { UnitSettingController } from "./controllers/unit-setting.controller";
import { UnitSettingService } from "./services/unit-setting.service";
import { UnitSettingRepository } from "./repositories/unit-setting.repository";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { Site } from "@/so/entities/iam/site/site.entity";
import { SiteSetting } from "@/so/entities/iam/site/site-setting.entity";
import { SystemSetting } from "@/so/entities/iam/system-setting/system-setting.entity";
import { SiteController } from "../site/controllers/site.controller";
import { SiteSettingController } from "../site/controllers/site-setting.controller";
import { SystemSettingController } from "../site/controllers/system-setting.controller";
import { SiteService } from "../site/services/site.service";
import { SiteSettingService } from "../site/services/site-setting.service";
import { SystemSettingService } from "../site/services/system-setting.service";
import { SiteRepository } from "../site/repositories/site.repository";
import { SiteSettingRepository } from "../site/repositories/site-setting.repository";
import { SystemSettingRepository } from "../site/repositories/system-setting.repository";
import { SystemConfiguration } from "@/so/entities/iam/system-configuration/system-configuration.entity";
import { SystemConfigurationController } from "../system-configuration/controllers/system-configuration.controller";
import { SystemConfigurationService } from "../system-configuration/services/system-configuration.service";
import { SystemConfigurationRepository } from "../system-configuration/repositories/system-configuration.repository";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Organization,
			OrganizationType,
			DefaultUnit,
			DefaultPosition,
			Unit,
			UnitConfiguration,
			SuperUnitConfiguration,
			OrganizationConfiguration,
			Employee,
			EmployeePosition,
			EmployeePositionChangeRequest,
			User,
			Position,
			Project,
			Permission,
			PositionPermission,
			PositionTypePermission,
			PositionPositionType,
			PositionType,
			PositionConfiguration,
			GlobalUnitConfiguration,
			GlobalOrganizationConfiguration,
			PositionTypeConfiguration,
			OrganizationSetting,
			UnitSetting,
			Site,
			SiteSetting,
			SystemSetting,
			SystemConfiguration,
		]),
		ClientsModule.register([
			{
				name: ERmqInjectionToken.AUDIT_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL],
					queue: ERmqQueue.AUDIT_QUEUE,
					queueOptions: {
						durable: true,
					},
				},
			},
		]),
		ClientsModule.register([
			{
				name: ERmqInjectionToken.SMS_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL],
					queue: ERmqQueue.SMS_QUEUE,
					queueOptions: {
						durable: true,
					},
				},
			},
		]),
		HttpModule,
		NotificationModule,
		FileUploadModule,
	],
	controllers: [
		OrganizationTypeController,
		DefaultUnitController,
		DefaultPositionController,
		OrganizationController,
		UnitController,
		UnitConfigurationController,
		SuperUnitConfigurationController,
		OrganizationConfigurationController,
		PositionController,
		EmployeeController,
		EmployeePositionController,
		EmployeePositionChangeRequestController,
		MigrationController,
		ProjectController,
		PositionPermissionController,
		PositionTypePermissionController,
		PositionPositionTypeController,
		PositionTypeController,
		PositionConfigurationController,
		GlobalOrganizationConfigurationController,
		GlobalUnitConfigurationController,
		PositionTypeConfigurationController,
		OrganizationSettingController,
		UnitSettingController,
		SiteController,
		SiteSettingController,
		SystemSettingController,
		SystemConfigurationController,
	],
	providers: [
		TransactionService,
		OrganizationTypeService,
		DefaultUnitService,
		DefaultPositionService,
		OrganizationService,
		UnitService,
		UnitConfigurationService,
		SuperUnitConfigurationService,
		OrganizationConfigurationService,
		PositionService,
		EmployeeService,
		EmployeePositionService,
		EmployeePositionChangeRequestService,
		ProjectService,
		PositionPermissionService,
		MigrationService,
		PositionTypePermissionService,
		PositionPositionTypeService,
		PositionTypeService,
		PositionConfigurationService,
		GlobalOrganizationConfigurationService,
		GlobalUnitConfigurationService,
		PositionTypeConfigurationService,

		OrganizationTypeRepository,
		DefaultUnitRepository,
		DefaultPositionRepository,
		OrganizationRepository,
		UnitRepository,
		UnitConfigurationRepository,
		SuperUnitConfigurationRepository,
		OrganizationConfigurationRepository,
		PositionRepository,
		EmployeeRepository,
		UserRepository,
		EmployeePositionRepository,
		EmployeePositionChangeRequestRepository,
		ProjectRepository,
		MigrationRepository,
		PositionPermissionRepository,
		AuthRepository,
		PositionTypeRepository,
		PositionTypePermissionRepository,
		PositionPositionTypeRepository,
		PositionConfigurationRepository,
		GlobalOrganizationConfigurationRepository,
		GlobalUnitConfigurationRepository,
		PositionTypeConfigurationRepository,
		OrganizationSettingService,
		OrganizationSettingRepository,
		UnitSettingService,
		UnitSettingRepository,
		SiteService,
		SiteRepository,
		SiteSettingService,
		SiteSettingRepository,
		SystemSettingService,
		SystemSettingRepository,
		SystemConfigurationService,
		SystemConfigurationRepository,
	],
})
export class OrganizationStructureModule {}
