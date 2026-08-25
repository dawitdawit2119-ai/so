import {
	EthiopianDateTenantAudit,
	TenantAudit,
} from "../../../modules/typeorm/audit.entity";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToOne,
} from "typeorm";
import { Employee } from "../../iam/organization-structure/employee.entity";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";

export enum EStaffType {
	OFFICE_HEAD = "office_head",
	DEPUTY = "deputy",
}

const schema = "chronicle";
@Entity({
	name: "staff",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Staff extends EthiopianDateTenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.staff,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "uuid", name: "employee_id" })
	employeeId: string;

	@OneToOne(
		() => Employee,
		(employee) => employee.staff,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "employee_id" })
	employee?: Employee;

	@Column({ type: "varchar", name: "staff_type" })
	staffType: EStaffType;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", name: "is_current", default: false })
	isCurrent: boolean;

	@Column({ type: "jsonb", name: "message_title" })
	messageTitle: LocaleValidationDto;

	@Column({ type: "jsonb", name: "message_content" })
	messageContent: LocaleValidationDto;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;
}
