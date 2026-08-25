import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";

const schema = "rent_calculator";

@Entity({
	name: "location_grades",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class LocationGrade extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar", name: "sub_city" })
	subCity: string;

	@Column({ type: "varchar", nullable: true })
	wereda?: string;

	@Column({ type: "varchar", nullable: true })
	kebele?: string;

	@Column({ type: "integer" })
	grade: number;

	@Column({ type: "decimal", name: "c1", precision: 5, scale: 4 })
	c1: number;

	@Column({ type: "varchar", nullable: true })
	description?: string;
}
