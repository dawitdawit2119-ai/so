import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { AdditionalTask } from "./additional-task.entity";

const schema = "performance";

@Entity({
	schema,
	name: "additional_task_participant",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class AdditionalTaskParticipant extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "additional_task_id" })
	additionalTaskId: string;

	@ManyToOne(
		() => AdditionalTask,
		(additionalTask) => additionalTask.additionalTaskParticipants,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "additional_task_id" })
	additionalTask: AdditionalTask;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.additionalTaskParticipants,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;
}
