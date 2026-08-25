import { Audit } from "../../../modules/typeorm/audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Position } from "../../iam/organization-structure/position.entity";

const schema = "record";
@Unique(["currentPositionId", "targetPositionId"])
@Entity({
	name: "record_forward_routes",
	synchronize: schema === process.env.DATABASE_SCHEMA,
	schema,
})
export class RecordForwardRoute extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "current_position_id", type: "uuid" })
	currentPositionId: string;

	@ManyToOne(
		() => Position,
		(p) => p.forwardRoutes,
	)
	@JoinColumn({ name: "current_position_id" })
	currentPosition: Position;

	@Column({ name: "target_position_id", type: "uuid" })
	targetPositionId: string;

	@ManyToOne(
		() => Position,
		(p) => p.targetForwardRoutes,
	)
	@JoinColumn({ name: "target_position_id" })
	targetPosition: Position;
}
