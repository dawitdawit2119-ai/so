import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { EDocumentType } from "../../modules/only-office/only-office.type";
import { EthiopianDateAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { Organization } from "../iam/organization-structure/organization.entity";
import { Document } from "./document/document.entity";

export enum ERetentionPeriodUnit {
	YEARS = "YEARS",
	MONTHS = "MONTHS",
	DAYS = "DAYS",
}

export enum ERetentionStartFrom {
	AFTER_ARCHIVE = "AFTER_ARCHIVE",
	AFTER_CREATE = "AFTER_CREATE",
}

export enum ERetentionAction {
	DELETE = "DELETE",
	REVIEW = "REVIEW",
	KEEP_FOREVER = "KEEP_FOREVER",
}

const schema = "dms";
@Entity({
	schema,
	name: "retention_rules",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RetentionRule extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column()
	organizationId: string;

	@ManyToOne(
		() => Organization,
		(organization) => organization.retentionRules,
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	// e.g 5
	@Column()
	periodValue: number;

	// YEARS | MONTHS | DAYS
	@Column({
		type: "varchar",
	})
	periodUnit: ERetentionPeriodUnit;

	@Column({
		type: "varchar",
	})
	startFrom: ERetentionStartFrom;

	// DELETE | REVIEW | KEEP_FOREVER
	@Column({
		type: "varchar",
	})
	action: ERetentionAction;

	@Column({ nullable: true })
	documentType?: EDocumentType;

	@OneToMany(
		() => Document,
		(doc) => doc.retentionRule,
	)
	documents?: Document[];
}
