import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { ApiProperty, ApiTags } from "@nestjs/swagger";
import { IsEmail, IsString } from "class-validator";
import { IsPublic } from "@tria-plc/iamapi-common";
import { NotificationService } from "@tria-plc/iamapi-common/module/notification/notification.service";
import { ENotificationChannel } from "@tria-plc/iamapi-common";

class SendTestEmailDto {
	@ApiProperty({ example: "org-uuid-here" })
	@IsString()
	organizationId: string;

	@ApiProperty({ example: "test@example.com" })
	@IsEmail()
	recipientEmail: string;
}

@ApiTags("Organization Email")
@Controller("organization-email")
export class OrganizationEmailController {
	constructor(private readonly notificationService: NotificationService) {}

	@IsPublic()
	@Post("test")
	@HttpCode(HttpStatus.OK)
	@IsPublic()
	async sendTest(@Body() dto: SendTestEmailDto) {
		await this.notificationService.sendNotification([
			{
				channel: ENotificationChannel.EMAIL,
				organizationId: dto.organizationId,
				recipientEmail: dto.recipientEmail,
				subject: { en: "Test Email", am: "የፈተና ኢሜይል" },
				content: {
					en: "This is a test email from Smart Office.",
					am: "ይህ ከ Smart Office የሚመጣ የፈተና ኢሜይል ነው።",
				},
				appKey: "iam",
			},
		]);
		return { message: "Test email sent" };
	}
}
