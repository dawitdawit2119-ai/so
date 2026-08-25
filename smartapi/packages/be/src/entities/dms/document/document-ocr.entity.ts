import {
	Column,
	CreateDateColumn,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from "typeorm";
import { DocumentVersion } from "./document-version.entity";

const schema = "dms";

@Entity({
	schema,
	name: "document_ocr",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DocumentOcr {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "document_version_id" })
	@Index("idx_document_ocr_version_id")
	documentVersionId: string;

	@ManyToOne(() => DocumentVersion, { onDelete: "CASCADE" })
	@JoinColumn({ name: "document_version_id" })
	documentVersion?: DocumentVersion;

	@Column({ name: "ocr_text", type: "text", nullable: true })
	ocrText?: string;

	@Column({ name: "status", length: 20, default: "pending" })
	status: "pending" | "processing" | "done" | "failed";

	@Column({ name: "attempts", type: "smallint", default: 0 })
	attempts: number;

	@Column({ name: "language", length: 10, nullable: true })
	language?: string;

	@CreateDateColumn({ name: "created_at" })
	createdAt?: Date;

	@UpdateDateColumn({ name: "updated_at" })
	updatedAt?: Date;
}
