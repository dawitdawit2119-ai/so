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
import { ERecordType } from "../../../utils/enums/statuses/record-type.enum";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { RecordType } from "./record-type.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { RecordSequence } from "./record-sequence.entity";
import { Record } from "./record.entity";
import { RecordTag } from "./record-tag.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_prefixes",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordPrefix extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@Column({ type: "boolean", default: false })
	isForCC: boolean;

	@Column()
	unitId: string;

	@ManyToOne(() => Unit, { nullable: false })
	@JoinColumn({ name: "unitId" })
	unit: Unit;

	@Column({ name: "position_id", type: "uuid", nullable: true })
	positionId: string;

	@ManyToOne(
		() => Position,
		(p) => p.recordPrefixes,
		{ nullable: true },
	)
	@JoinColumn({ name: "position_id" })
	position: Position;

	@Column({ name: "record_tag_id", type: "uuid", nullable: true })
	recordTagId: string;

	@ManyToOne(
		() => RecordTag,
		(p) => p.recordPrefixes,
		{ nullable: true },
	)
	@JoinColumn({ name: "record_tag_id" })
	recordTag: RecordTag;

	@Column({ type: "boolean", default: false, name: "is_for_reference_number" })
	isForReferenceNumber: boolean;

	@Column({ name: "record_type", nullable: true })
	recordTypeKey: ERecordType;

	@ManyToOne(
		() => RecordType,
		(recordType) => recordType.recordPrefixes,
		{
			nullable: false,
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({
		name: "record_type",
		referencedColumnName: "key",
		foreignKeyConstraintName: "fk_record_type_prefix",
	})
	recordType: RecordType;

	@OneToMany(
		() => RecordSequence,
		(recordSequence) => recordSequence.recordPrefix,
	)
	recordSequences?: RecordSequence[];

	@OneToMany(
		() => Record,
		(record) => record.recordPrefix,
	)
	records?: Record[];
}
