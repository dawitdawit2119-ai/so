import { TypeOrmConfigService } from "@/so/modules/typeorm/typeorm.service";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BookingModule } from "./module/booking/booking.module";
import { SharedAuthModule } from "@/so/modules/auth/shared-auth.module";
import { DataSeeder } from "./db/seed/seeder";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { CMSModule } from "./module/cms/cms.module";
import { RouterModule } from "@nestjs/core";
import { TicketingModule } from "./module/ticketing/ticketing.module";
import { SocialMediaModule } from "./module/social-media/social-media.module";
@Module({
	imports: [
		TypeOrmModule.forRootAsync({
			useClass: TypeOrmConfigService,
		}),
		SharedAuthModule,
		BookingModule,
		CMSModule,
		TicketingModule,
		SocialMediaModule,
		RouterModule.register([
			{
				path: "/booking",
				module: BookingModule,
			},
			{
				path: "/cms",
				module: CMSModule,
			},
			{
				path: "/ticketing",
				module: TicketingModule,
			},
			{
				path: "/social-media",
				module: SocialMediaModule,
			},
		]),
		FileUploadModule,
		NotificationModule,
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
