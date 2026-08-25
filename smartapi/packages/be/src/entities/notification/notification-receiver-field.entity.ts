import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { NotificationReceiver } from "./notification-receiver.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { NotificationEvent } from "./notification-event.entity";

const schema = "chronicle";
@Entity({
	schema,
	name: "notification_receiver_fields",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["key", "notificationEventId"])
export class NotificationReceiverField extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "notification_event_id" })
	notificationEventId: string;

	@ManyToOne(
		() => NotificationEvent,
		(event) => event.notificationReceiverFields,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "notification_event_id" })
	notificationEvent: NotificationEvent;

	@Column()
	key: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@OneToMany(
		() => NotificationReceiver,
		(receiver) => receiver.notificationReceiverField,
		{ cascade: true },
	)
	notificationReceivers: NotificationReceiver[];
}
