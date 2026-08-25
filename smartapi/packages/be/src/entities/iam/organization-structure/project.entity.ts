import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	Column,
	Entity,
	JoinColumn,
	OneToMany,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Organization } from "./organization.entity";
import { ManyToOne } from "typeorm/decorator/relations/ManyToOne";
import { Unit } from "./unit.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Position } from "./position.entity";

const schema = "iam";
@Entity({
	schema,
	name: "projects",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["key", "unitId"])
export class Project extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column()
	key: string;

	@Column({ type: "timestamptz", name: "from", nullable: true })
	from: Date;

	@Column({ type: "text", name: "amharic_from", nullable: true })
	amharicFrom: string;

	@Column({ type: "timestamptz", name: "to", nullable: true })
	to: Date;

	@Column({ type: "text", name: "amharic_to", nullable: true })
	amharicTo: string;

	@Column({ type: "uuid", name: "unit_id", nullable: true })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(org) => org.projects,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "uuid", name: "organization_id" })
	organizationId: string;

	@ManyToOne(
		() => Organization,
		(org) => org.positions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@OneToMany(
		() => Position,
		(unit) => unit.project,
	)
	positions?: Position[];
}
