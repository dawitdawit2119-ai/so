import { Entity } from "typeorm/decorator/entity/Entity";
import { Record as R } from "./record.entity";
import {
	Column,
	JoinColumn,
	ManyToOne,
	OneToMany,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { ESignStatus } from "../../../utils/enums/statuses/sign-status.enum";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { User } from "../../iam/user/user.entity";
import { RecordSignature } from "./record-signature.entity";
import { RecordCollaboratorComments } from "./record-collaborator-comments.entity";

const schema = "record";
@Entity({
	schema: "record",
	name: "record_collaborators",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordCollaborator extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "boolean", default: false, name: "is_current" })
	isCurrent: boolean;

	@Column({ name: "sign_status", type: "varchar", default: ESignStatus.DRAFT })
	signStatus: ESignStatus;

	@Column({ type: "text", nullable: true, name: "amharic_created_at" })
	amharicCreatedAt: string;

	@Column({ type: "timestamptz", nullable: true, name: "signed_at" })
	signedAt: Date;

	@Column({ type: "text", nullable: true, name: "amharic_signed_at" })
	amharicSignedAt: string;

	@Column({ type: "uuid", name: "record_id" })
	recordId: string;

	@Column({ type: "text", name: "comment", nullable: true })
	comment?: string;

	@ManyToOne(
		() => R,
		(record) => record.collaborators,
		{
			nullable: false,
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_id" })
	record: R;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employee) => employee.recordCollaborations,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition: EmployeePosition;

	@Column({ type: "uuid", name: "user_id" })
	userId: string;

	@ManyToOne(
		() => User,
		(employee) => employee.recordCollaborations,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "user_id" })
	user: User;

	@OneToOne(
		() => RecordSignature,
		(recordSignature) => recordSignature.recordCollaborator,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	recordSignature: RecordSignature;

	@OneToMany(
		() => RecordCollaboratorComments,
		(comments) => comments.recordCollaborator,
	)
	comments: RecordCollaboratorComments[];
}
