import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { RolePermission } from "@/so/entities/iam/user/role-permission.entity";
import { Role } from "@/so/entities/iam/user/role.entity";
import { UserRole } from "@/so/entities/iam/user/user-role.entity";
import { User } from "@/so/entities/iam/user/user.entity";
import { RoleController } from "./controllers/role.controller";
import { UserController } from "./controllers/user.controller";
import { RoleRepository } from "./repositories/role.repository";
import { UserRepository } from "./repositories/user.repository";
import { RoleService } from "./services/role.service";
import { UserService } from "./services/user.service";
import { PermissionController } from "./controllers/permission.controller";
import { RolePermissionController } from "./controllers/role-permission.controller";
import { RolePermissionService } from "./services/role-permission.service";
import { PermissionService } from "./services/permission.service";
import { PermissionRepository } from "./repositories/permission.repository";
import { RolePermissionRepository } from "./repositories/role-permission.repository";
import { UserRoleController } from "./controllers/user-role.controller";
import { UserRoleRepository } from "./repositories/user-role.repository";
import { UserRoleService } from "./services/user-role.service";
import { DocumentaryRequirement } from "@/so/entities/iam/user/documentary-requirement.entity";
import { UserDocumentController } from "./controllers/user-document.controller";
import { UserDocumentRepository } from "./repositories/user-document.repository";
import { DocumentaryRequirementRepository } from "./repositories/documentary-requirement.repository";
import { UserDocumentService } from "./services/user-document.service";
import { DocumentaryRequirementService } from "./services/documentary-requirement.service";
import { UserDocument } from "@/so/entities/iam/user/user-document.entity";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { MinioModule } from "nestjs-minio-client";
import { DocumentaryRequirementController } from "./controllers/documentary-requirement.controller";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { AccountConfiguration } from "@/so/entities/iam/user/account-config.entity";
import { AccountConfigController } from "./controllers/account-config.controller";
import { AccountConfigurationRepository } from "./repositories/account-config.repository";
import { AccountConfigService } from "./services/account-config.service";
import { AuthRepository } from "../auth/repositories/auth.repository";
import { Application } from "@/so/entities/iam/user/application.entity";
import { ApplicationController } from "./controllers/application.controller";
import { ApplicationRepository } from "./repositories/application.repository";
import { ApplicationService } from "./services/application.service";
@Module({
	imports: [
		TypeOrmModule.forFeature([
			User,
			Role,
			Permission,
			UserRole,
			RolePermission,
			UserDocument,
			DocumentaryRequirement,
			AccountConfiguration,
			Application,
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
		MinioModule.register(minioConfig),
		NotificationModule,
	],
	controllers: [
		UserController,
		RoleController,
		UserRoleController,
		PermissionController,
		RolePermissionController,
		UserDocumentController,
		DocumentaryRequirementController,
		AccountConfigController,
		ApplicationController,
	],
	providers: [
		FileUploadService,
		TransactionService,
		UserRepository,
		RoleRepository,
		PermissionRepository,
		UserRoleRepository,
		RolePermissionRepository,
		UserDocumentRepository,
		DocumentaryRequirementRepository,
		AccountConfigurationRepository,
		ApplicationRepository,
		UserService,
		RoleService,
		UserRoleService,
		RolePermissionService,
		PermissionService,
		UserDocumentService,
		DocumentaryRequirementService,
		AccountConfigService,
		AuthRepository,
		ApplicationService,
	],
	exports: [UserService],
})
export class UserModule {}
