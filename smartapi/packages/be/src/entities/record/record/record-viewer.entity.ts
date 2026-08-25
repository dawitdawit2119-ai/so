import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Position } from "../../iam/organization-structure/position.entity";
import { User } from "../../iam/user/user.entity";
import { Record } from "./record.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { ERecordViewerType } from "../../../utils/enums/statuses/record-type.enum";

const schema = "record";
@Entity({
	schema,
	name: "record_viewers",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordViewer extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "timestamptz", name: "viewed_at", nullable: true })
	viewedAt?: Date;

	@Column({ type: "varchar", name: "type", nullable: false })
	type: ERecordViewerType;

	@Column({ name: "user_id", nullable: true })
	userId: string;

	@Column({ name: "position_id", nullable: true })
	positionId?: string;

	@Column({ name: "record_id", nullable: true })
	recordId?: string;

	@ManyToOne(
		() => User,
		(u) => u.recordViewers,
	)
	@JoinColumn({ name: "user_id" })
	user?: User;

	@ManyToOne(
		() => Position,
		(ep) => ep.recordViewers,
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@ManyToOne(
		() => Record,
		(r) => r.recordViewers,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "record_id" })
	record?: Record;
}
