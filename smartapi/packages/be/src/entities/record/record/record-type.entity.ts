import { Entity, PrimaryColumn, Column, OneToMany } from "typeorm";
import { Record as R } from "./record.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { ERecordType } from "../../../utils/enums/statuses/record-type.enum";
import { RecordBox } from "../workflow/record-box.entity";
import { RecordPrefix } from "./record-prefix.entity";
import { RecordSuffix } from "./record-suffix.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_types",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordType extends Audit {
	@PrimaryColumn({ type: "varchar" })
	key: ERecordType;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description: LocaleValidationDto;

	@OneToMany(
		() => R,
		(record) => record.recordType,
	)
	records: R[];

	@OneToMany(
		() => RecordPrefix,
		(record) => record.recordType,
	)
	recordPrefixes: RecordPrefix[];

	@OneToMany(
		() => RecordSuffix,
		(record) => record.recordType,
	)
	recordSuffixes: RecordSuffix[];

	@OneToMany(
		() => RecordBox,
		(record) => record.recordType,
	)
	recordBoxes?: RecordBox[];
}
