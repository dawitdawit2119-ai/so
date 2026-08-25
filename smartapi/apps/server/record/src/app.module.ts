import { TypeOrmConfigService } from "@/so/modules/typeorm/typeorm.service";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SharedAuthModule } from "@/so/modules/auth/shared-auth.module";
import { OrganizationTenantInterceptor } from "@/so/modules/auth/services/tenant.interceptor";
import { RecordModule } from "./module/record/record.module";
import { DataSeeder } from "./db/seed/seeder";
import { WorkflowModule } from "./module/workflow/workflow.module";
import { APP_GUARD } from "@nestjs/core";
import { HasActiveDelegationGuard } from "@/so/modules/auth/services/has-active-delegation.guard";
import { ThrottlerModule } from "@nestjs/throttler";
import { ThrottlerBehindProxyGuard } from "@/so/modules/auth/services/throttler-proxy.guard";
import { TemplateModule } from "./module/template/template.module";
import { registerHandlebarsHelpers } from "@/so/utils/helpers/handlebars.helper";
import { AuditClientModule } from "@/so/modules/mezgeb";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { DiagnosticsModule } from "@/so/modules/diagnostics/diagnostics.module";

@Module({
	imports: [
		SharedAuthModule,
		// ThrottlerModule.forRoot({
		// 	throttlers: [
		// 		{
		// 			ttl: Number(process.env.THROTTLER_TTL ?? 60000),
		// 			limit: Number(process.env.THROTTLER_LIMIT ?? 60),
		// 		},
		// 	],
		// }),
		RecordModule,
		WorkflowModule,
		TemplateModule,
		FileUploadModule,
		DiagnosticsModule.register({
			appName: "record",
			downstreamTargets: [
				{
					name: "chronicle",
					baseUrl:
						process.env.CHRONICLE_BASE_URL ?? process.env.CHRONICLE_SERVICE_URL,
				},
				{
					name: "dms",
					baseUrl: process.env.DMS_BASE_URL ?? process.env.DMS_SERVICE_URL,
				},
				{
					name: "iam",
					baseUrl: process.env.IAM_BASE_URL ?? process.env.IAM_SERVICE_URL,
				},
				{
					name: "file-scanner",
					baseUrl: process.env.BASE_FILE_SCANNER_URL,
				},
			],
		}),
		AuditClientModule,
		TypeOrmModule.forRootAsync({
			useClass: TypeOrmConfigService,
		}),
	],
	controllers: [],
	providers: [
		DataSeeder,
		{
			provide: APP_GUARD,
			useClass: HasActiveDelegationGuard,
		},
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
export class AppModule {
	constructor() {
		registerHandlebarsHelpers();
	}
}
