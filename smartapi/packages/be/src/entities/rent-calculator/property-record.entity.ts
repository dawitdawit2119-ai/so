import {
	BeforeInsert,
	Column,
	Entity,
	JoinColumn,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { AreaRow } from "./area-row.entity";
import { HousingStructureScore } from "./housing-structure-score.entity";

export enum PropertyType {
	RESIDENTIAL = "RESIDENTIAL",
	COMMERCIAL = "COMMERCIAL",
}

const schema = "rent_calculator";

@Entity({
	name: "property_records",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PropertyRecord extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar", name: "reference_number", unique: true })
	referenceNumber: string;

	@Column({ type: "enum", enum: PropertyType, name: "property_type" })
	propertyType: PropertyType;

	@Column({ type: "varchar", name: "sub_city" })
	subCity: string;

	@Column({ type: "varchar" })
	wereda: string;

	@Column({ type: "varchar" })
	kebele: string;

	@Column({ type: "varchar", name: "house_number", nullable: true })
	houseNumber?: string;

	@Column({ type: "varchar", nullable: true })
	block?: string;

	@Column({ type: "varchar", nullable: true })
	parcel?: string;

	@Column({ type: "varchar", name: "map_number", nullable: true })
	mapNumber?: string;

	@Column({ type: "varchar", name: "building_name", nullable: true })
	buildingName?: string;

	@Column({ type: "varchar", name: "locality_name", nullable: true })
	localityName?: string;

	@Column({
		type: "decimal",
		name: "compound_area_title",
		precision: 12,
		scale: 4,
		nullable: true,
	})
	compoundAreaTitle?: number;

	@Column({
		type: "decimal",
		name: "compound_area_aerial",
		precision: 12,
		scale: 4,
		nullable: true,
	})
	compoundAreaAerial?: number;

	@Column({
		type: "decimal",
		name: "coordinate_x",
		precision: 14,
		scale: 8,
		nullable: true,
	})
	coordinateX?: number;

	@Column({
		type: "decimal",
		name: "coordinate_y",
		precision: 14,
		scale: 8,
		nullable: true,
	})
	coordinateY?: number;

	@Column({ type: "integer", name: "area_grade", nullable: true })
	areaGrade?: number;

	@Column({
		type: "decimal",
		name: "area_c1",
		precision: 5,
		scale: 4,
		nullable: true,
	})
	areaC1?: number;

	@Column({ type: "integer", name: "housing_grade", nullable: true })
	housingGrade?: number;

	@Column({
		type: "decimal",
		name: "housing_c2",
		precision: 5,
		scale: 4,
		nullable: true,
	})
	housingC2?: number;

	@Column({ type: "integer", name: "floor_number", default: 0 })
	floorNumber: number;

	@Column({
		type: "decimal",
		name: "floor_factor",
		precision: 5,
		scale: 4,
		nullable: true,
	})
	floorFactor?: number;

	@Column({
		type: "decimal",
		name: "total_physical_area",
		precision: 12,
		scale: 4,
		nullable: true,
	})
	totalPhysicalArea?: number;

	@Column({
		type: "decimal",
		name: "total_rental_estimation_area",
		precision: 12,
		scale: 4,
		nullable: true,
	})
	totalRentalEstimationArea?: number;

	@Column({
		type: "decimal",
		name: "base_rate",
		precision: 10,
		scale: 2,
		nullable: true,
	})
	baseRate?: number;

	@Column({
		type: "decimal",
		name: "monthly_rent_usd",
		precision: 12,
		scale: 2,
		nullable: true,
	})
	monthlyRentUSD?: number;

	@Column({
		type: "decimal",
		name: "monthly_rent_etb",
		precision: 14,
		scale: 2,
		nullable: true,
	})
	monthlyRentETB?: number;

	@Column({ type: "uuid", name: "calculated_by", nullable: true })
	calculatedBy?: string;

	@Column({ type: "timestamptz", name: "calculated_at", nullable: true })
	calculatedAt?: Date;

	@OneToMany(
		() => AreaRow,
		(row) => row.propertyRecord,
		{ cascade: true, eager: true },
	)
	@JoinColumn()
	areaRows: AreaRow[];

	@OneToMany(
		() => HousingStructureScore,
		(score) => score.propertyRecord,
		{ cascade: true, eager: true },
	)
	@JoinColumn()
	housingScores: HousingStructureScore[];

	@BeforeInsert()
	generateReferenceNumber() {
		const date = new Date();
		const y = date.getFullYear();
		const m = String(date.getMonth() + 1).padStart(2, "0");
		const d = String(date.getDate()).padStart(2, "0");
		const rand = String(Math.floor(Math.random() * 999999)).padStart(6, "0");
		this.referenceNumber = `RC-${y}${m}${d}-${rand}`;
	}
}
