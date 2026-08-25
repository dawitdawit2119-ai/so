import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { TypeOrmModule } from "@nestjs/typeorm";

import { TypeOrmConfigService } from "@tria-plc/api-common/modules/typeorm/typeorm.service";
import {
	ERmqInjectionToken,
	ERmqQueue,
} from "@tria-plc/api-common/utils/enums/queue.enum";
import { IamModule } from "@tria-plc/iamapi-common";
import { SharedAuthModule } from "@tria-plc/iamapi-common/module/shared-auth/shared-auth.module";
import { seedApplications } from "./db/seed/applications.seed";
import { allPermissions } from "./db/seed/permissions";
import { allPositionTypePermissions } from "./db/seed/position-type-permissions";
import { allRolePermissions } from "./db/seed/role-permissions";
import { IamExtensionModule } from "./module/unit-configuration-extension/iam-extension.module";
import { UserDetailModule } from "./module/user-detail/user-detail.module";
import { OrganizationEmailModule } from "./module/organization-email/organization-email.module";

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		TypeOrmModule.forRootAsync({
			useClass: TypeOrmConfigService,
		}),
		IamModule.forRoot({
			applications: seedApplications,
			permissions: allPermissions,
			rolePermissions: allRolePermissions,
			positionTypePermissions: allPositionTypePermissions,
		}),
		UserDetailModule,
		IamExtensionModule,
		OrganizationEmailModule,
		// Registers the global JwtGuard / HasActiveDelegationGuard (not included by
		// IamModule.forRoot() itself — see @tria-plc/iamapi-common README).
		SharedAuthModule,
		// Required: iamapi-common's services (OrganizationService, UserService, ...)
		// non-optionally @Inject(ERmqInjectionToken.AUDIT_SERVICE) a ClientProxy.
		// Without this registration, Nest DI fails at bootstrap.
		ClientsModule.register([
			{
				name: ERmqInjectionToken.AUDIT_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL || "amqp://localhost:5672"],
					queue: ERmqQueue.AUDIT_QUEUE,
					queueOptions: { durable: true },
				},
			},
		]),
	],
	controllers: [],
	providers: [],
})
export class AppModule {}
