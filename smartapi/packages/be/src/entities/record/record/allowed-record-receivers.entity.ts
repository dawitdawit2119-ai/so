import { Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Column } from "typeorm/decorator/columns/Column";
import { Unique } from "typeorm/decorator/Unique";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { PositionType } from "../../iam/organization-structure/position-type.entity";

const schema = "record";
@Entity({
	schema,
	name: "allowed_record_receivers",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["unitId", "positionTypeId"])
export class AllowedRecordReceivers extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "unit_id", type: "uuid" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.allowedRecordReceivers,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ name: "position_type_id", type: "uuid" })
	positionTypeId: string;

	@ManyToOne(
		() => PositionType,
		(position) => position.allowedRecordReceivers,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_type_id" })
	positionType: PositionType;
}
