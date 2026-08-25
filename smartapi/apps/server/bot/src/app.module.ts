import { TypeOrmConfigService } from "@/so/modules/typeorm/typeorm.service";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SharedAuthModule } from "@/so/modules/auth/shared-auth.module";
import { DataSeeder } from "./db/seed/seeder";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { BotModule } from "./module/chatwoot/bot.module";
@Module({
	imports: [
		TypeOrmModule.forRootAsync({
			useClass: TypeOrmConfigService,
		}),
		SharedAuthModule,
		FileUploadModule,
		NotificationModule,
		BotModule,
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
