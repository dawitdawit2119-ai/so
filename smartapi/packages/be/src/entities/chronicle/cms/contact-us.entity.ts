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
} from "typeorm";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";

export enum EContactUsType {
	LOCATION = "LOCATION",
	PHONE_NUMBER = "PHONE_NUMBER",
	EMAIL = "EMAIL",
}

const schema = "chronicle";
@Entity({
	name: "contact_us",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ContactUs extends EthiopianDateTenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.goal,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_Id" })
	unit?: Unit;

	@Column({ type: "varchar" })
	type: EContactUsType;

	@Column({ type: "jsonb", nullable: true })
	name: LocaleValidationDto;

	@Column()
	value: string;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;
}
