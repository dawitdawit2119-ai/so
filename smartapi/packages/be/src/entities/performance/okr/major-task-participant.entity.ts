import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { MajorTask } from "./major-task.entity";
import { Position } from "../../iam/organization-structure/position.entity";

const schema = "performance";

@Entity({
	schema,
	name: "major_task_participant",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class MajorTaskParticipant extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "major_task_id" })
	majorTaskId: string;

	@ManyToOne(
		() => MajorTask,
		(majorTask) => majorTask.majorTaskParticipants,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "major_task_id" })
	majorTask: MajorTask;

	@Column({ type: "uuid", name: "position_id" })
	positionId: string;

	@ManyToOne(
		() => Position,
		(position) => position.majorTaskParticipants,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;
}
