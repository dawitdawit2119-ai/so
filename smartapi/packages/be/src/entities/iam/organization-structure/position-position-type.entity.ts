import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	Index,
	Unique,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Position } from "./position.entity";
import { PositionType } from "./position-type.entity";

const schema = "iam";

@Entity({
	schema,
	name: "position_position_types",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["positionId", "positionTypeId"])
@Index("IDX_position_position_types_position_type_id", ["positionTypeId"])
export class PositionPositionType extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "position_id", type: "uuid" })
	positionId: string;

	@ManyToOne(
		() => Position,
		(position) => position.positionPositionTypes,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_id" })
	position: Position;

	@Column({ name: "position_type_id", type: "uuid" })
	positionTypeId: string;

	@ManyToOne(
		() => PositionType,
		(positionType) => positionType.positionPositionTypes,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_type_id" })
	positionType: PositionType;
}
