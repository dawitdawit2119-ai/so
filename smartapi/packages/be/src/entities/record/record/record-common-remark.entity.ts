import {
	Entity,
	Column,
	PrimaryGeneratedColumn,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_common_remarks",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordCommonRemark extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => Unit,
		(org) => org.recordCommonRemarks,
		{ cascade: true },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ name: "unit_id", nullable: true })
	unitId?: string;

	@Column({ type: "jsonb" })
	remark: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description: LocaleValidationDto;
}
