import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { NotificationReceiver } from "./notification-receiver.entity";
import { Unit } from "../iam/organization-structure/unit.entity";
import { NotificationEvent } from "./notification-event.entity";
import { ENotificationChannel } from "../shared/notification.entity";

const schema = "chronicle";
@Entity({
	schema,
	name: "notification_templates",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["unitId", "notificationEventId", "notificationReceiverId", "channel"])
export class NotificationTemplate extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "unit_id", nullable: true })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(e) => e.notificationTemplates,
		{ nullable: true },
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;

	@Column({ name: "notification_receiver_id", nullable: true })
	notificationReceiverId: string;

	@ManyToOne(
		() => NotificationReceiver,
		(event) => event.notificationTemplates,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "notification_receiver_id" })
	notificationReceiver: NotificationReceiver;

	@Column({ name: "notification_event_id", nullable: true })
	notificationEventId: string;

	@ManyToOne(
		() => NotificationEvent,
		(event) => event.notificationTemplates,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "notification_event_id" })
	notificationEvent: NotificationEvent;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	subject: LocaleValidationDto;

	@Column({ type: "jsonb" })
	body: LocaleValidationDto;

	@Column({ type: "varchar" })
	channel: ENotificationChannel;
}
