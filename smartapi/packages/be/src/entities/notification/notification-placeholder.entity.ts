import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { NotificationEvent } from "./notification-event.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";

const schema = "chronicle";
@Entity({
	schema,
	name: "notification_placeholders",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["key", "notificationEventId"])
export class NotificationPlaceholder extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => NotificationEvent,
		(template) => template.notificationPlaceholders,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "notification_event_id" })
	notificationEvent: NotificationEvent;

	@Column({ type: "uuid", name: "notification_event_id" })
	notificationEventId: string;

	@Column({ type: "jsonb" })
	key: LocaleValidationDto;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;
}
