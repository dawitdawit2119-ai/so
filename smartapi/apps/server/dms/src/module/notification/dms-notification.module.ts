import { Module } from "@nestjs/common";
import { DmsNotificationController } from "./dms-notification.controller";
import { DmsNotificationService } from "./dms-notification.service";

@Module({
	controllers: [DmsNotificationController],
	providers: [DmsNotificationService],
	exports: [DmsNotificationService],
})
export class DmsNotificationModule {}
