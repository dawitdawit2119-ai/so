import {
	Column,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";

import { OcrLanguage } from "../../../utils/enums/dms/dms.enum";

export type { OcrLanguage };
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { DocumentCollaborator } from "./document-collaborator.entity";
import { Document } from "./document.entity";

const schema = "dms";
@Entity({
	schema,
	name: "document_versions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DocumentVersion extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "version_number" })
	versionNumber: number;

	@Column({ name: "is_latest", default: true })
	isLatest: boolean;

	@Column({ name: "only_office_save_status", default: 6 })
	onlyOfficeSaveStatus?: number;

	@Column({ name: "file_info", type: "jsonb" })
	fileInfo: MinioFileOptions;

	@Column({ name: "document_id" })
	@Index()
	documentId?: string;

	@ManyToOne(
		() => Document,
		(document) => document.versions,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "document_id" })
	document?: Document;

	@Column({ name: "thumbnail_key", length: 500, nullable: true })
	thumbnailKey?: string;

	@Column({ name: "content_hash", length: 64, nullable: true })
	contentHash?: string;

	@Column({ name: "ocr_language", length: 10, nullable: true })
	ocrLanguage?: OcrLanguage;

	@Column({ name: "editor_id", nullable: true })
	editorId?: string | null;

	@ManyToOne(
		() => DocumentCollaborator,
		(documentCollaborator) => documentCollaborator.versions,
		{
			onDelete: "SET NULL",
		},
	)
	@JoinColumn({ name: "editor_id" })
	editor?: DocumentCollaborator | null;
}
