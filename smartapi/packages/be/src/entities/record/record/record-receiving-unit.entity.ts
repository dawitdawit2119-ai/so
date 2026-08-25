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
import { Record } from "./record.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_receiver_units",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordReceivingUnit extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "record_id" })
	recordId: string;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@Column({ type: "integer", name: "order", nullable: true })
	order?: number;

	@Column({ type: "integer", name: "group_order", nullable: true })
	groupOrder?: number;

	@Column({ type: "text", nullable: true })
	suffix?: string;

	@Column({ type: "text", nullable: true })
	prefix?: string;

	@ManyToOne(
		() => Record,
		(rc) => rc.receivingUnits,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "record_id" })
	record: Record;

	@ManyToOne(
		() => Unit,
		(u) => u.recordReceivingUnits,
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;
}
