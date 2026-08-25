import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Record } from "../record/record.entity";

const schema = "record";

@Entity({
	schema,
	name: "request_form_summary_source_links",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["sourceRecordId"])
export class RequestFormSummarySourceLink extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "summary_record_id", type: "uuid" })
	summaryRecordId: string;

	@ManyToOne(() => Record, { onDelete: "CASCADE" })
	@JoinColumn({ name: "summary_record_id" })
	summaryRecord?: Record;

	@Column({ name: "source_record_id", type: "uuid" })
	sourceRecordId: string;

	@ManyToOne(() => Record, { onDelete: "RESTRICT" })
	@JoinColumn({ name: "source_record_id" })
	sourceRecord?: Record;

	@Column({ name: "source_dms_link_id", type: "uuid", nullable: true })
	sourceDmsLinkId?: string | null;
}
