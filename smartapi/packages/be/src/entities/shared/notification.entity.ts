import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { User } from "../iam/user/user.entity";
import { Audit } from "../../modules/typeorm/audit.entity";
import { EmployeePosition } from "../iam/organization-structure/employee-position.entity";
import { Position } from "../iam/organization-structure/position.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import {
	ENotificationChannel,
	ENotificationStatus,
} from "../../utils/enums/notification-channel.enum";

export {
	ENotificationChannel,
	ENotificationStatus,
} from "../../utils/enums/notification-channel.enum";

const schema = "iam";
@Entity({
	schema,
	name: "notifications",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Notification extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "text", name: "recipient_phone_number", nullable: true })
	recipientPhoneNumber: string;

	@Column({ type: "text", name: "recipient_email", nullable: true })
	recipientEmail: string;

	@Column({ type: "text", name: "recipient_name", nullable: true })
	recipientName: string;

	@Column({ type: "uuid", name: "recipient_id", nullable: true })
	recipientId: string;

	@Column({ type: "uuid", name: "item_id", nullable: true })
	itemId: string;

	@Column({ type: "text", name: "item_type", nullable: true })
	itemType: string;

	@ManyToOne(
		() => User,
		(user) => user.notifications,
	)
	@JoinColumn({ name: "recipient_id" })
	recipient: User;

	@Column({ type: "uuid", name: "position_id", nullable: true })
	positionId: string;

	@ManyToOne(
		() => Position,
		(p) => p.notifications,
	)
	@JoinColumn({ name: "position_id" })
	position: Position;

	@Column({ type: "uuid", name: "employee_position_id", nullable: true })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.notifications,
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition: EmployeePosition;

	@Column({ type: "varchar" })
	channel: ENotificationChannel;

	@Column({ type: "jsonb" })
	subject: LocaleValidationDto;

	@Column({ type: "text" })
	appKey: string;

	@Column({ type: "jsonb", nullable: true })
	content: LocaleValidationDto;

	@Column({ type: "json", nullable: true })
	metadata: Record<string, any>; // e.g., { phoneNumber: '', email: '' }

	@Column({ type: "varchar", default: ENotificationStatus.PENDING })
	status: ENotificationStatus;

	@Column({ nullable: true })
	errorMessage: string;

	@Column({ default: false })
	isSeen: boolean; // for in-app inbox
}
