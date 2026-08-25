import {
	Entity,
	Column,
	ManyToOne,
	JoinColumn,
	PrimaryGeneratedColumn,
	OneToOne,
	Unique,
} from "typeorm";
import { Record } from "./record.entity";
import { RecordContent } from "./record-content.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { EmployeeSignature } from "../../iam/record-element/employee-signature.entity";
import { RecordCollaborator } from "./record-collaborator.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";

const schema = "record";

@Entity({
	schema,
	name: "record_signatures",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["signatureId", "recordContentId", "version", "recordCollaboratorId"])
export class RecordSignature extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "boolean", name: "is_delegate", default: false })
	isDelegate: boolean;

	@Column({ type: "int", default: 1 })
	version: number;

	@Column({ type: "uuid", name: "delegator_id", nullable: true })
	delegatorId?: string;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.delegatedSignatures,
		{ nullable: true },
	)
	@JoinColumn({ name: "delegator_id" })
	delegator?: EmployeePosition;

	@Column({ type: "uuid", name: "signature_id" })
	signatureId: string;

	@ManyToOne(
		() => EmployeeSignature,
		(record) => record.recordSignatures,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "signature_id" })
	signature: EmployeeSignature;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId: string;

	@ManyToOne(
		() => RecordContent,
		(record) => record.signatures,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent: RecordContent;

	@Column({ type: "uuid", name: "record_collaborator_id", nullable: true })
	recordCollaboratorId: string;

	@OneToOne(
		() => RecordCollaborator,
		(record) => record.recordSignature,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_collaborator_id" })
	recordCollaborator: RecordCollaborator;
}
