import { Audit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { RecordContent } from "./record-content.entity";
import { RecordHeader } from "../../iam/record-element/header.entity";
import { RecordFooter } from "../../iam/record-element/footer.entity";

const schema = "record";

@Entity({
	schema,
	name: "record_templates",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["key", "unitId", "locale"])
export class RecordTemplate extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "name", type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ name: "key" })
	key: string;

	@Column({ name: "locale", nullable: false, default: "am" })
	locale: string;

	@Column({ nullable: true, name: "subject" })
	subject?: string;

	@Column({ nullable: true, name: "body" })
	body?: string;

	@Column({ nullable: true, name: "sincerely_text" })
	sincerelyText?: string;

	@Column({ name: "header_id", nullable: true })
	headerId?: string;

	@ManyToOne(
		() => RecordHeader,
		(recordType) => recordType.recordContents,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "header_id" })
	header?: RecordHeader;

	@Column({ name: "footer_id", nullable: true })
	footerId?: string;

	@ManyToOne(
		() => RecordFooter,
		(recordType) => recordType.recordContents,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "footer_id" })
	footer?: RecordFooter;

	@Column({ name: "unit_id", nullable: true })
	unitId?: string;

	@ManyToOne(
		() => Unit,
		(u) => u.recordTemplates,
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;

	@OneToMany(
		() => RecordContent,
		(r) => r.recordTemplate,
	)
	recordContents: RecordContent[];
}
