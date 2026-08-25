import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Record as R } from "./record.entity";
import { RecordContent } from "./record-content.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { MinioFileOptions } from "../../../modules/minio/minio.type";

const schema = "record";
@Entity({
	schema,
	name: "record_replies",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordReply extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "uuid", name: "record_id" })
	recordId: string;

	@ManyToOne(() => R, { onDelete: "CASCADE" })
	@JoinColumn({ name: "record_id" })
	record?: R;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId: string;

	@ManyToOne(() => RecordContent, { onDelete: "CASCADE" })
	@JoinColumn({ name: "record_content_id" })
	recordContent?: RecordContent;

	@Column({ type: "text", nullable: true })
	comment?: string | null;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(() => EmployeePosition, { onDelete: "CASCADE" })
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({
		type: "uuid",
		name: "delegator_employee_position_id",
		nullable: true,
	})
	delegatorEmployeePositionId?: string | null;

	@ManyToOne(() => EmployeePosition, { nullable: true, onDelete: "SET NULL" })
	@JoinColumn({ name: "delegator_employee_position_id" })
	delegatedEmployeePosition?: EmployeePosition;

	@Column({ type: "uuid", name: "position_id" })
	positionId: string;

	@ManyToOne(() => Position, { onDelete: "CASCADE" })
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@Column({ type: "boolean", name: "is_with_delegation", default: false })
	isWithDelegation?: boolean;

	@Column({ type: "jsonb", name: "attachments", nullable: true })
	attachment?: MinioFileOptions | null;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;
}
