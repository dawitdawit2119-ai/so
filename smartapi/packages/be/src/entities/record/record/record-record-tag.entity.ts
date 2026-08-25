import {
	Entity,
	ManyToOne,
	PrimaryGeneratedColumn,
	JoinColumn,
	Column,
} from "typeorm";
import { RecordContent } from "./record-content.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { RecordTag } from "./record-tag.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_record_tags",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordTagRecord extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId: string;

	@Column({ type: "uuid", name: "record_tag_id" })
	recordTagId: string;

	@ManyToOne(
		() => RecordContent,
		(rc) => rc.recordTagRecords,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent: RecordContent;

	@ManyToOne(
		() => RecordTag,
		(rt) => rt.recordTagRecords,
	)
	@JoinColumn({ name: "record_tag_id" })
	recordTag: RecordTag;
}
