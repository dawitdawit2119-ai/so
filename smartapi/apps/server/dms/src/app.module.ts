import { ThrottlerBehindProxyGuard } from "@/so/modules/auth/services/throttler-proxy.guard";
import { SharedAuthModule } from "@/so/modules/auth/shared-auth.module";
import { DiagnosticsModule } from "@/so/modules/diagnostics/diagnostics.module";
import { AuditClientModule } from "@/so/modules/mezgeb";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { TypeOrmConfigService } from "@/so/modules/typeorm/typeorm.service";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ThrottlerModule } from "@nestjs/throttler";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DataSeeder } from "./db/seed/seeder";
import { DocumentModule } from "./module/document/dms.module";
import { DmsNotificationModule } from "./module/notification/dms-notification.module";

@Module({
	imports: [
		TypeOrmModule.forRootAsync({
			useClass: TypeOrmConfigService,
		}),
		SharedAuthModule,
		ThrottlerModule.forRoot({
			throttlers: [
				{
					ttl: Number(process.env.THROTTLER_TTL ?? 60000),
					limit: Number(process.env.THROTTLER_LIMIT ?? 60),
				},
			],
		}),
		FileUploadModule,
		DocumentModule,
		DmsNotificationModule,
		DiagnosticsModule.register({
			appName: "dms",
		}),
		AuditClientModule,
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
	],
	controllers: [],
	providers: [
		DataSeeder,
		TransactionService,
		{
			provide: APP_GUARD,
			useClass: ThrottlerBehindProxyGuard,
		},
		// {
		// 	provide: "APP_INTERCEPTOR",
		// 	useClass: OrganizationTenantInterceptor,
		// },
	],
})
export class AppModule {}
