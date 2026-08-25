import {
	Entity,
	ManyToOne,
	PrimaryGeneratedColumn,
	JoinColumn,
	Column,
} from "typeorm";
import { RecordContent } from "./record-content.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { MinioFileOptions } from "../../../modules/minio/minio.type";

const schema = "record";
@Entity({
	schema,
	name: "record_attachments",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordAttachment extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId?: string;

	@Column({ type: "boolean", default: true, name: "is_current" })
	isCurrent: boolean;

	@ManyToOne(
		() => RecordContent,
		(rc) => rc.recordAttachments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent?: RecordContent;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "jsonb", nullable: true })
	sealedFileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	/**
	 * When this attachment mirrors a request-form DMS document, keep the
	 * document id so stamped versions can update the same attachment row.
	 */
	@Column({ type: "uuid", name: "source_document_id", nullable: true })
	sourceDocumentId?: string | null;
}
