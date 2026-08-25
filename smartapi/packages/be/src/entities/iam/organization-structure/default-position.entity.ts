import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { DefaultUnit } from "./default-unit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "default_positions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["key", "defaultUnitId"])
export class DefaultPosition extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "text" })
	key: string;

	@Column({ type: "text" })
	description: string;

	@Column({ type: "integer", default: 0 })
	rank: number;

	@Column({ type: "uuid", name: "parent_id", nullable: true })
	parentId?: string;

	@ManyToOne(
		() => DefaultPosition,
		(defaultPosition) => defaultPosition.childDefaultPositions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "parent_id" })
	parentPosition?: DefaultPosition;

	@OneToMany(
		() => DefaultPosition,
		(defaultPosition) => defaultPosition.parentPosition,
		{ cascade: true },
	)
	childDefaultPositions?: DefaultPosition[];

	@Column({ type: "uuid", name: "default_unit_id" })
	defaultUnitId: string;

	@ManyToOne(
		() => DefaultUnit,
		(defaultUnit) => defaultUnit.defaultPositions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "default_unit_id" })
	defaultUnit?: DefaultUnit;
}
