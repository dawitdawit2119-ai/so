import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { ERecordSequenceType } from "../../../utils/enums/statuses/record-type.enum";
import { RecordPrefix } from "./record-prefix.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_sequences",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["year", "unitId", "recordSequenceType", "recordPrefixId", "count"])
export class RecordSequence extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ default: 1 })
	count: number;

	@Column()
	year: number;

	@Column({ name: "unit_id" })
	unitId: string;

	@ManyToOne(() => Unit, { nullable: false })
	@JoinColumn({ name: "unit_id" })
	unit: Unit;

	@Column({ name: "record_prefix_id", nullable: true })
	recordPrefixId: string;

	@ManyToOne(
		() => RecordPrefix,
		(rp) => rp.recordSequences,
		{ nullable: true },
	)
	@JoinColumn({ name: "record_prefix_id" })
	recordPrefix: RecordPrefix;

	@Column({
		type: "varchar",
		name: "record_sequence_type",
		default: ERecordSequenceType.INTERNAL,
	})
	recordSequenceType: ERecordSequenceType;
}
