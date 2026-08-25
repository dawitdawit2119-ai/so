import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { Event } from "./event.entity";

const schema = "booking";
@Entity({
	name: "event_categories",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class EventCategory extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "title" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", name: "description" })
	description: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@OneToMany(
		() => Event,
		(event) => event.eventCategory,
	)
	events: Event[];
}
