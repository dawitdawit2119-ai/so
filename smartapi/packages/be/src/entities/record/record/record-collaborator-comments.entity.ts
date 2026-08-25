import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Record as R } from "./record.entity";
import { RecordCollaborator } from "./record-collaborator.entity";
import { RecordContent } from "./record-content.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_collaborator_comments",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique("uq_record_collaborator_content", [
	"recordContentId",
	"recordCollaboratorId",
])
export class RecordCollaboratorComments extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "record_id" })
	recordId: string;

	@ManyToOne(
		() => R,
		(record) => record.collaboratorComments,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_id" })
	record: R;

	@Column({ type: "text", name: "comment" })
	comment: string;

	@Column({ type: "uuid", name: "record_collaborator_id" })
	recordCollaboratorId: string;

	@ManyToOne(
		() => RecordCollaborator,
		(recordCollaborator) => recordCollaborator.comments,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_collaborator_id" })
	recordCollaborator: RecordCollaborator;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId: string;

	@ManyToOne(
		() => RecordContent,
		(recordContent) => recordContent.collaboratorComments,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent: RecordContent;
}
