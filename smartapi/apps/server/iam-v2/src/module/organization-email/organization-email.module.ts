import { Module } from "@nestjs/common";
import { NotificationModule } from "@tria-plc/iamapi-common/module/notification/notification.module";
import { OrganizationEmailController } from "./organization-email.controller";

@Module({
	imports: [NotificationModule],
	controllers: [OrganizationEmailController],
})
export class OrganizationEmailModule {}
