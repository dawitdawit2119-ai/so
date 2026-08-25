import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Resource } from "./resource.entity";
import { Audit } from "../../modules/typeorm/audit.entity";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";

const schema = "booking";
@Entity({
	schema,
	name: "resource_images",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ResourceImage extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "jsonb", nullable: false })
	name: LocaleValidationDto;

	@Column({ name: "resource_id", nullable: true })
	resourceId: string;

	@ManyToOne(
		() => Resource,
		(resource) => resource.resourceImages,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "resource_id" })
	resource?: Resource;
}
