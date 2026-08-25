import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { PropertyRecord } from "./property-record.entity";

const schema = "rent_calculator";

@Entity({
	name: "housing_structure_scores",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class HousingStructureScore extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "property_record_id" })
	propertyRecordId: string;

	@ManyToOne(
		() => PropertyRecord,
		(record) => record.housingScores,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "property_record_id" })
	propertyRecord: PropertyRecord;

	@Column({ type: "integer", name: "category_number" })
	categoryNumber: number;

	@Column({ type: "varchar", name: "category_name" })
	categoryName: string;

	@Column({ type: "jsonb", name: "selected_materials" })
	selectedMaterials: { name: string; coefficient: number }[];

	@Column({ type: "decimal", name: "given_points", precision: 8, scale: 4 })
	givenPoints: number;

	@Column({ type: "decimal", name: "category_weight", precision: 6, scale: 2 })
	categoryWeight: number;
}
