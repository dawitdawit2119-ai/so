import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Organization } from "./organization.entity";
import { Unit } from "./unit.entity";
import { User } from "../user/user.entity";
import { EmployeePosition } from "./employee-position.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { EmployeeSignature } from "../record-element/employee-signature.entity";
import { Record } from "../../record/record/record.entity";
import { EEmployeeStatus, EUserStatus } from "../../../utils/enums/user.enum";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { RecordCC } from "../../record/record/record-cc.entity";
import { Staff } from "../../chronicle/cms/staff.entity";

const schema = "iam";
@Entity({
	schema,
	name: "employees",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Employee extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "is_current", default: true, type: "boolean" })
	isCurrent: boolean;

	@Column({ name: "status", type: "varchar", default: EEmployeeStatus.PENDING })
	status: EEmployeeStatus;

	// remove nullable
	@Column({ type: "jsonb", nullable: true })
	name: LocaleValidationDto;

	@Column({ name: "organization_id", nullable: true })
	organizationId?: string;

	@ManyToOne(
		() => Organization,
		(org) => org.units,
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@Column({ name: "unit_id", nullable: true })
	unitId?: string;

	@Column({ name: "user_id" })
	userId?: string;

	@ManyToOne(
		() => Unit,
		(org) => org.employees,
		{ cascade: true },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@OneToMany(
		() => EmployeePosition,
		(unit) => unit.employee,
		{ cascade: true },
	)
	employeePositions?: EmployeePosition[];

	@ManyToOne(
		() => User,
		(e) => e.employee,
		{
			cascade: true,
		},
	)
	@JoinColumn({ name: "user_id" })
	user?: User;

	@OneToMany(
		() => EmployeeSignature,
		(signature) => signature.employee,
		{ cascade: true },
	)
	signatures?: EmployeeSignature[];

	@OneToOne(
		() => Staff,
		(staff) => staff.employee,
		{
			cascade: true,
		},
	)
	staff?: Staff;
}
