import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { EventCategory } from "./event-category.entity";

const schema = "booking";
@Entity({ name: "events", synchronize: process.env.DATABASE_SCHEMA === schema })
export class Event extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "title" })
	title: LocaleValidationDto;

	@Column({ unique: true })
	slug: string;

	@Column({ type: "jsonb", name: "description" })
	description: LocaleValidationDto;

	@Column({ type: "jsonb", name: "content" })
	content: LocaleValidationDto;

	@Column({ type: "jsonb", name: "location" })
	location: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "timestamp", nullable: true, name: "start_time" })
	startTime?: Date;

	@Column({ type: "timestamp", nullable: true, name: "end_time" })
	endTime?: Date;

	@ManyToOne(
		() => EventCategory,
		(eventCategory) => eventCategory.events,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "event_category_id" })
	eventCategory: EventCategory;

	@Column({ type: "uuid", name: "event_category_id" })
	eventCategoryId: string;
}
