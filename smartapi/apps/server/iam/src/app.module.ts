import { TypeOrmConfigService } from "@/so/modules/typeorm/typeorm.service";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserModule } from "./module/user/user.module";
import { OrganizationStructureModule } from "./module/organization-structure/organization-structure.module";
import { AuthModule } from "./module/auth/auth.modue";
import { SharedAuthModule } from "@/so/modules/auth/shared-auth.module";
import { DataSeeder } from "./db/seed/seeder";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { RecordElementModule } from "./module/record-elements/record-elemet.module";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { APP_GUARD } from "@nestjs/core";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ThrottlerModule } from "@nestjs/throttler";
import { ThrottlerBehindProxyGuard } from "@/so/modules/auth/services/throttler-proxy.guard";
import { AuditClientModule, AuditListenerModule } from "@/so/modules/mezgeb";
import { DiagnosticsModule } from "@/so/modules/diagnostics/diagnostics.module";
import { IamSyncModule } from "./module/iam-sync/iam-sync.module";
// import { AuditClientModule } from "@/so/modules/mezgeb";
@Module({
	imports: [
		TypeOrmModule.forRootAsync({
			useClass: TypeOrmConfigService,
		}),
		// AuditClientModule.forRoot(),
		AuthModule,
		SharedAuthModule,
		// ThrottlerModule.forRoot({
		// 	throttlers: [
		// 		{
		// 			ttl: Number(process.env.THROTTLER_TTL ?? 60000),
		// 			limit: Number(process.env.THROTTLER_LIMIT ?? 60),
		// 		},
		// 	],
		// }),
		UserModule,
		IamSyncModule,
		FileUploadModule,
		OrganizationStructureModule,
		RecordElementModule,
		NotificationModule,
		DiagnosticsModule.register({
			appName: "iam",
			downstreamTargets: [
				{
					name: "record",
					baseUrl:
						process.env.RECORD_BASE_URL ?? process.env.RECORD_SERVICE_URL,
				},
				{
					name: "dms",
					baseUrl: process.env.DMS_BASE_URL ?? process.env.DMS_SERVICE_URL,
				},
				{
					name: "chronicle",
					baseUrl:
						process.env.CHRONICLE_BASE_URL ?? process.env.CHRONICLE_SERVICE_URL,
				},
				{
					name: "file-scanner",
					baseUrl: process.env.BASE_FILE_SCANNER_URL,
				},
			],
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
		// {
		// 	provide: APP_GUARD,
		// 	useClass: ThrottlerBehindProxyGuard,
		// },
		// {
		// 	provide: "APP_INTERCEPTOR",
		// 	useClass: OrganizationTenantInterceptor,
		// },
	],
})
export class AppModule {}
