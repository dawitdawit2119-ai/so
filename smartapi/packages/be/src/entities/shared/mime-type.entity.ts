import { Audit } from "../../modules/typeorm/audit.entity";
import {
	Column,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { FileType } from "./file-type.entity";

const schema = "chronicle";

@Entity({
	schema,
	name: "mime_types",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class MimeType extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar", unique: true })
	value: string;

	@Column({ type: "varchar", nullable: true })
	extension?: string;

	@Index()
	@Column({ type: "uuid", name: "file_type_id" })
	fileTypeId: string;

	@ManyToOne(
		() => FileType,
		(fileType) => fileType.mimeTypes,
		{ onDelete: "RESTRICT", onUpdate: "CASCADE" },
	)
	@JoinColumn({ name: "file_type_id" })
	fileType: FileType;

	@Column({ type: "boolean", default: true, name: "is_active" })
	isActive: boolean;
}
