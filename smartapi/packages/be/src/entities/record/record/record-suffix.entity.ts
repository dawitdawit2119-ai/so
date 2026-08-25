import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { ManyToOne, JoinColumn } from "typeorm";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { ERecordType } from "../../../utils/enums/statuses/record-type.enum";
import { RecordType } from "./record-type.entity";
// import { Unit } from "../../unit/unit.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_suffixes",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordSuffix extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@Column()
	unitId: string;

	@Column({ type: "boolean", default: false })
	isForCC: boolean;

	@ManyToOne(() => Unit, { nullable: false })
	@JoinColumn({ name: "unitId" })
	unit: Unit;

	@Column({ name: "record_type" })
	recordTypeKey: ERecordType;

	@ManyToOne(
		() => RecordType,
		(recordType) => recordType.recordSuffixes,
		{
			nullable: false,
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({
		name: "record_type",
		referencedColumnName: "key",
		foreignKeyConstraintName: "fk_record_type_suffix",
	})
	recordType: RecordType;
}
