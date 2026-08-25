import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { IncomingInstance } from "./incoming-instance.entity";

const schema = "record";

@Entity({
	name: "incoming_instance_comments",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class IncomingInstanceComments extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "incoming_instance_id", type: "uuid" })
	incomingInstanceId: string;

	@ManyToOne(
		() => IncomingInstance,
		(instance) => instance.comments,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "incoming_instance_id" })
	incomingInstance?: IncomingInstance;

	@Column({ name: "commentor_id", type: "uuid" })
	commentorId: string;

	@ManyToOne(() => EmployeePosition, {
		nullable: false,
		onUpdate: "CASCADE",
		onDelete: "NO ACTION",
	})
	@JoinColumn({ name: "commentor_id" })
	commentor?: EmployeePosition;

	@Column({ name: "delegate_commenter_id", type: "uuid", nullable: true })
	delegateCommenterId?: string;

	@ManyToOne(() => EmployeePosition, {
		nullable: true,
		onUpdate: "CASCADE",
		onDelete: "NO ACTION",
	})
	@JoinColumn({ name: "delegate_commenter_id" })
	delegateCommenter?: EmployeePosition;

	@Column({ type: "text" })
	comment: string;
}
