import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	JoinColumn,
	ManyToOne,
	OneToMany,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { RecordTagRecord } from "./record-record-tag.entity";
import { RecordPrefix } from "./record-prefix.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_tags",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordTag extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@Column({ type: "varchar", unique: true })
	key: string;

	@Column({ type: "text", nullable: true })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(r) => r.recordTags,
	)
	@JoinColumn({ name: "unitId" })
	unit: Unit;

	@OneToMany(
		() => RecordTagRecord,
		(rt) => rt.recordTag,
	)
	recordTagRecords?: RecordTagRecord[];

	@OneToMany(
		() => RecordPrefix,
		(recordPrefix) => recordPrefix.recordTag,
	)
	recordPrefixes?: RecordPrefix[];
}
