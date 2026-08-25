import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	OneToMany,
	JoinColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { NotificationEvent } from "./notification-event.entity";
import { NotificationReceiverField } from "./notification-receiver-field.entity";
import { NotificationTemplate } from "./notification-template.entity";
import { Position } from "../iam/organization-structure/position.entity";
import { Unit } from "../iam/organization-structure/unit.entity";
import { PositionType } from "../iam/organization-structure/position-type.entity";

export enum ENotificationReceiverType {
	POSITION = "position",
	RECEIVER_FIELD = "notification_receiver_field",
	POSITION_TYPE = "position_type",
}

const schema = "chronicle";
@Entity({
	schema,
	name: "notification_receivers",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["unitId", "notificationEventId", "positionId"])
@Unique(["unitId", "notificationEventId", "unitIdKey", "positionTypeId"])
@Unique(["unitId", "notificationEventId", "notificationReceiverFieldId"])
export class NotificationReceiver extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "unit_id", nullable: true })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(e) => e.notificatonReceivers,
		{ nullable: true },
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;

	@Column({ name: "unit_id_key", nullable: true })
	unitIdKey: string;

	@Column({ name: "notification_event_id" })
	notificationEventId: string;

	@ManyToOne(
		() => NotificationEvent,
		(event) => event.notificationReceivers,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "notification_event_id" })
	notificationEvent: NotificationEvent;

	@Column({ name: "send_email", default: false })
	sendEmail: boolean;

	@Column({ name: "send_sms", default: false })
	sendSms: boolean;

	@Column({ name: "send_in_app", default: false })
	sendInApp: boolean;

	@Column({ name: "position_id", nullable: true })
	positionId: string;

	@ManyToOne(
		() => Position,
		(position) => position.notificationReceivers,
		{
			nullable: true,
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "position_id" })
	position: Position;

	@Column({ name: "position_type_id", nullable: true })
	positionTypeId: string;

	@ManyToOne(
		() => PositionType,
		(positionType) => positionType.notificationReceivers,
		{
			nullable: true,
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "position_type_id" })
	positionType: PositionType;

	@Column({ name: "notification_receiver_field_id", nullable: true })
	notificationReceiverFieldId: string;

	@ManyToOne(
		() => NotificationReceiverField,
		(field) => field.notificationReceivers,
		{
			nullable: true,
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "notification_receiver_field_id" })
	notificationReceiverField: NotificationReceiverField;

	@Column({ type: "varchar" })
	type: ENotificationReceiverType;

	@OneToMany(
		() => NotificationTemplate,
		(template) => template.notificationReceiver,
		{ cascade: true },
	)
	notificationTemplates: NotificationTemplate[];
}
