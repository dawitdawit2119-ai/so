import {
	Entity,
	Column,
	ManyToOne,
	JoinColumn,
	PrimaryGeneratedColumn,
	OneToMany,
	Unique,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { RecordContent } from "./record-content.entity";
import { ERecordCC } from "../../../utils/enums/statuses/record-type.enum";
import { ERecordCCStatus } from "../../../utils/enums/statuses/workflow-status.enum";
import { Position } from "../../iam/organization-structure/position.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { Employee } from "../../iam/organization-structure/employee.entity";
import { IncomingInstance } from "../workflow/incoming-instance.entity";

const schema = "record";

@Entity({
	schema: "record",
	name: "record_ccs",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordCC extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => Position,
		(position) => position.ccs,
		{
			nullable: true,
			onDelete: "SET NULL",
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "position_id" })
	position: Position;

	@Column({ type: "uuid", name: "position_id", nullable: true })
	positionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(position) => position.ccs,
		{
			nullable: true,
			onDelete: "SET NULL",
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition: EmployeePosition;

	@Column({ type: "uuid", name: "employee_position_id", nullable: true })
	employeePositionId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.ccs,
		{
			nullable: true,
			onDelete: "SET NULL",
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;

	@Column({ type: "uuid", name: "unit_id", nullable: true })
	unitId: string;

	@Column({ type: "integer", name: "order", nullable: true })
	order?: number;

	@Column({ type: "integer", name: "group_order", nullable: true })
	groupOrder?: number;

	@Column({ type: "text", nullable: true })
	suffix?: string;

	@Column({ type: "text", nullable: true })
	prefix?: string;

	@Column({ name: "cc_type" })
	type: ERecordCC;

	@Column({ name: "is_for_your_reference", type: "boolean", default: false })
	isForYourReference: boolean;

	@ManyToOne(
		() => RecordContent,
		(rc) => rc.ccs,
		{
			nullable: false,
			onDelete: "CASCADE",
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent: RecordContent;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId: string;

	@Column({ name: "has_seen", type: "boolean", default: false })
	hasSeen: boolean;

	@Column({
		type: "timestamptz",
		name: "seen_at",
		nullable: true,
	})
	seenAt?: Date;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.recordCCsSeenByEmployeePosition,
		{
			nullable: true,
			onDelete: "CASCADE",
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "seen_by_employee_position_id" })
	seenByEmployeePosition: EmployeePosition;

	@Column({
		type: "uuid",
		name: "seen_by_employee_position_id",
		nullable: true,
	})
	seenByEmployeePositionId: string;

	@Column({
		type: "varchar",
		name: "status",
		default: ERecordCCStatus.DRAFT,
	})
	status: ERecordCCStatus;

	@OneToMany(
		() => IncomingInstance,
		(ii) => ii.recordCC,
	)
	incomingInstances: IncomingInstance[];
}
