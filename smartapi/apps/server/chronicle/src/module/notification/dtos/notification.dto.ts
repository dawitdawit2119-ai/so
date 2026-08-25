import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { IsEnum } from "class-validator";

export class NotificationDto {
	@IsEnum(ENotificationEventKey)
	key: ENotificationEventKey;
}
