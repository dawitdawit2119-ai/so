import { TypeOrmConfigService } from "@/so/modules/typeorm/typeorm.service";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ComplaintModule } from "./module/complaint/complaint.modue";
import { SharedAuthModule } from "@/so/modules/auth/shared-auth.module";
import { DataSeeder } from "./db/seed/seeder";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { MetabaseModule } from "./module/metabase/metabase.module";
import { NotificationModule as ChronicleNotificationModule } from "./module/notification/notification.module";
import { CMSModule } from "./module/cms/cms.module";
import { ChatModule } from "./module/chat/chat.module";
import { AuditListenerModule } from "@/so/modules/mezgeb";
import { ClamavModule } from "./module/clamav/clamav.module";
import { FileTypeModule } from "./module/file-type/file-type.module";
import { DiagnosticsModule } from "@/so/modules/diagnostics/diagnostics.module";
import { AuditLogExtensionModule } from "./module/audit-log-extension/audit-log-extension.module";
@Module({
	imports: [
		TypeOrmModule.forRootAsync({
			useClass: TypeOrmConfigService,
		}),
		ComplaintModule,
		MetabaseModule,
		SharedAuthModule,
		FileUploadModule,
		NotificationModule,
		ChronicleNotificationModule,
		AuditListenerModule,
		CMSModule,
		ChatModule,
		ClamavModule,
		FileTypeModule,
		AuditLogExtensionModule,
		DiagnosticsModule.register({
			appName: "chronicle",
			clamav: {
				enabled: process.env.CLAMAV_SCAN_ENABLED === "true",
				host: process.env.CLAMAV_HOST,
				port: Number(process.env.CLAMAV_PORT ?? 3310),
				timeoutMs: Number(process.env.CLAMAV_TIMEOUT_MS ?? 5000),
			},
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
					name: "iam",
					baseUrl: process.env.IAM_BASE_URL ?? process.env.IAM_SERVICE_URL,
				},
			],
		}),
	],
	controllers: [],
	providers: [
		DataSeeder,
		TransactionService,
		// {
		// 	provide: "APP_INTERCEPTOR",
		// 	useClass: OrganizationTenantInterceptor,
		// },
	],
})
export class AppModule {}
