import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Employee } from "../organization-structure/employee.entity";
import { RecordSignature } from "../../record/record/record-signature.entity";
import type { MinioFileOptions } from "../../../modules/minio/minio.type";
import { IncomingInstance } from "../../record/workflow/incoming-instance.entity";

const schema = "iam";
@Entity({
	schema,
	name: "employee_signatures",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class EmployeeSignature extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false, name: "is_current" })
	isCurrent: boolean;

	@Column({ name: "employee_id", nullable: true })
	employeeId: string;

	@ManyToOne(
		() => Employee,
		(employee) => employee.signatures,
	)
	@JoinColumn({ name: "employee_id" })
	employee?: Employee;

	@OneToMany(
		() => RecordSignature,
		(rs) => rs.signature,
	)
	recordSignatures: RecordSignature[];

	@OneToMany(
		() => IncomingInstance,
		(incomingInstance) => incomingInstance.signature,
	)
	incomingInstances: IncomingInstance[];

	presigned?: string;
}
