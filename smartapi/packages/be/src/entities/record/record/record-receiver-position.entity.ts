import {
	Entity,
	ManyToOne,
	PrimaryGeneratedColumn,
	JoinColumn,
	Column,
} from "typeorm";
import { RecordContent } from "./record-content.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Position } from "../../iam/organization-structure/position.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_receiver_positions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordReceiverPosition extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId: string;

	@Column({ type: "uuid", name: "position_id" })
	positionId: string;

	@Column({ type: "int", default: 0 })
	order: number;

	@ManyToOne(
		() => RecordContent,
		(rc) => rc.receiverPositions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent: RecordContent;

	@ManyToOne(
		() => Position,
		(p) => p.recordReceiverPositions,
	)
	@JoinColumn({ name: "position_id" })
	position: Position;
}
