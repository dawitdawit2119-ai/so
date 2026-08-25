import {
	Entity,
	ManyToOne,
	PrimaryGeneratedColumn,
	JoinColumn,
	Column,
} from "typeorm";
import { RecordContent } from "./record-content.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_receiver_employees",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordReceiverEmployee extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId: string;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@Column({ type: "int", default: 0 })
	order: number;

	@ManyToOne(
		() => RecordContent,
		(rc) => rc.receiverEmployees,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent: RecordContent;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.recordReceiverEmployees,
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition: EmployeePosition;
}
