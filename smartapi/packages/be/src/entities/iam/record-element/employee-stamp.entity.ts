import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { EmployeePosition } from "../organization-structure/employee-position.entity";
import type { MinioFileOptions } from "../../../modules/minio/minio.type";
import { RecordStamp } from "../../record/record/record-stamp.entity";
import { IncomingInstance } from "../../record/workflow/incoming-instance.entity";

const schema = "iam";
@Entity({
	schema,
	name: "employee_stamps",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class EmployeeStamp extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "jsonb", nullable: false })
	name: Record<string, string>;

	@Column({ name: "locale", nullable: true })
	locale: string;

	@Column({ type: "boolean", default: false, name: "is_current" })
	isCurrent: boolean;

	@Column({ name: "employee_position_id", type: "uuid" })
	employeePositionId?: string;

	@OneToMany(
		() => RecordStamp,
		(recordStamp) => recordStamp.stamp,
	)
	recordStamps?: RecordStamp[];

	@ManyToOne(
		() => EmployeePosition,
		(e) => e.stamps,
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@OneToMany(
		() => IncomingInstance,
		(incomingInstance) => incomingInstance.teeter,
	)
	incomingInstances: IncomingInstance[];

	presigned?: string;
}
