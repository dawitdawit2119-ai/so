import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { NotificationReceiver } from "./notification-receiver.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { NotificationPlaceholder } from "./notification-placeholder.entity";
import { NotificationReceiverField } from "./notification-receiver-field.entity";
import { NotificationTemplate } from "./notification-template.entity";
import { ENotificationEventKey } from "../../utils/enums/notification/notification.enum";

const schema = "chronicle";
@Entity({
	schema,
	name: "notification_events",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class NotificationEvent extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ unique: true })
	key: ENotificationEventKey;

	@Column({ type: "jsonb", nullable: true })
	name: LocaleValidationDto;

	@OneToMany(
		() => NotificationReceiver,
		(receiver) => receiver.notificationEvent,
		{ cascade: true },
	)
	notificationReceivers: NotificationReceiver[];

	@OneToMany(
		() => NotificationReceiverField,
		(receiverField) => receiverField.notificationEvent,
		{ cascade: true },
	)
	notificationReceiverFields: NotificationReceiverField[];

	@OneToMany(
		() => NotificationPlaceholder,
		(placeholder) => placeholder.notificationEvent,
		{ cascade: true },
	)
	notificationPlaceholders: NotificationPlaceholder[];

	@OneToMany(
		() => NotificationTemplate,
		(template) => template.notificationEvent,
		{ cascade: true },
	)
	notificationTemplates: NotificationTemplate[];
}
