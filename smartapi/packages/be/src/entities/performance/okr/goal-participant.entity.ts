import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Position } from "../../iam/organization-structure/position.entity";
import { Goal } from "./goal.entity";

const schema = "performance";

@Entity({
	schema,
	name: "goal_participant",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class GoalParticipant extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "goal_id" })
	goalId: string;

	@ManyToOne(
		() => Goal,
		(goal) => goal.goalParticipants,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "goal_id" })
	goal?: Goal;

	@Column({ type: "uuid", name: "position_id" })
	positionId: string;

	@ManyToOne(
		() => Position,
		(position) => position.goalParticipants,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;
}
