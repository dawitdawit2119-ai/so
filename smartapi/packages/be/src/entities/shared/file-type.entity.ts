import { Audit } from "../../modules/typeorm/audit.entity";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { MimeType } from "./mime-type.entity";

const schema = "chronicle";

@Entity({
	schema,
	name: "file_types",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class FileType extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar", unique: true })
	key: string;

	@Column({ type: "varchar" })
	label: string;

	@Column({ type: "boolean", default: true, name: "is_active" })
	isActive: boolean;

	@OneToMany(
		() => MimeType,
		(mimeType) => mimeType.fileType,
	)
	mimeTypes: MimeType[];
}
