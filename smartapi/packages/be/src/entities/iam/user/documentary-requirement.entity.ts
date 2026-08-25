import { Audit } from "../../../modules/typeorm/audit.entity";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	Unique,
} from "typeorm";
import { UserDocument } from "./user-document.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { EUserDocumentType } from "../../../utils/enums/user.enum";

const schema = "iam";
@Entity({
	schema,
	name: "documentary_requirements",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DocumentaryRequirement extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "title", type: "jsonb" })
	title: LocaleValidationDto;

	@Column({ nullable: true, type: "jsonb" })
	description?: LocaleValidationDto;

	@Column({ name: "key", type: "varchar", unique: true })
	key: string;

	@Column({ name: "type", type: "varchar" })
	type: EUserDocumentType;

	@Column({ name: "order", type: "int" })
	order: number;

	@Column({ default: true, name: "is_active" })
	isActive: boolean;

	@Column({ name: "is_optional", default: false })
	isOptional: boolean;

	@OneToMany(
		() => UserDocument,
		(ud) => ud.document,
	)
	userDocuments: UserDocument[];
}
