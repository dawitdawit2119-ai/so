import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { DetailTask } from "./detail-task.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { Expectation } from "./expectation.entity";

const schema = "performance";

@Entity({
	schema,
	name: "detail_task_participant",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DetailTaskParticipant extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "detail_task_id" })
	detailTaskId: string;

	@ManyToOne(
		() => DetailTask,
		(detailTask) => detailTask.detailTaskParticipants,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "detail_task_id" })
	detailTask: DetailTask;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.detailTaskParticipants,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@OneToMany(
		() => Expectation,
		(expectation) => expectation.detailTaskParticipant,
	)
	expectations: Expectation[];
}
