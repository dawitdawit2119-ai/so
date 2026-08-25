import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { Position } from "./position.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { PositionTypePermission } from "./position-type-permission.entity";
import { Unit } from "./unit.entity";
import { NotificationReceiver } from "../../notification/notification-receiver.entity";
import { PositionTypeConfiguration } from "./position-type-configuration.entity";
import { AllowedRecordReceivers } from "../../record/record/allowed-record-receivers.entity";
import { PositionPositionType } from "./position-position-type.entity";

const schema = "iam";
@Entity({
	schema,
	name: "position_types",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PositionType extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ unique: true })
	key: string;

	@Column({ type: "boolean", default: false, name: "is_system" })
	isSystem?: boolean;

	@Column({ name: "unit_id", nullable: true })
	unitId?: string;

	@ManyToOne(
		() => Unit,
		(org) => org.positionTypes,
		{ cascade: true },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@OneToMany(
		() => Position,
		(position) => position.positionType,
	)
	positions: Position[];

	@OneToMany(
		() => PositionPositionType,
		(positionPositionType) => positionPositionType.positionType,
	)
	positionPositionTypes: PositionPositionType[];

	@OneToMany(
		() => PositionTypePermission,
		(ptp) => ptp.positionType,
	)
	positionTypePermissions: PositionTypePermission[];

	@OneToMany(
		() => NotificationReceiver,
		(notificationReceiver) => notificationReceiver.positionType,
	)
	notificationReceivers?: Notification[];

	@OneToMany(
		() => PositionTypeConfiguration,
		(positionTypeConfiguration) => positionTypeConfiguration.positionType,
		{
			cascade: true,
		},
	)
	positionTypeConfigurations?: PositionTypeConfiguration[];

	@OneToMany(
		() => AllowedRecordReceivers,
		(allowedRecordReceivers) => allowedRecordReceivers.positionType,
	)
	allowedRecordReceivers?: AllowedRecordReceivers[];
}
