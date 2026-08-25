import { TypeOrmConfigService } from "@/so/modules/typeorm/typeorm.service";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SharedAuthModule } from "@/so/modules/auth/shared-auth.module";
import { DataSeeder } from "./db/seed/seeder";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { PlanModule } from "./module/plan/plan.module";
import { ServiceModule } from "./module/service/service.module";
import { QueueModule } from "./module/queue/queue.module";
import { OkrModule } from "./module/okr/okr.module";
import { registerHandlebarsHelpers } from "@/so/utils/helpers/handlebars.helper";
@Module({
	imports: [
		TypeOrmModule.forRootAsync({
			useClass: TypeOrmConfigService,
		}),
		PlanModule,
		ServiceModule,
		SharedAuthModule,
		FileUploadModule,
		QueueModule,
		OkrModule,
		// NotificationModule,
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
export class AppModule {
	constructor() {
		registerHandlebarsHelpers();
	}
}
