import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { PropertyRecord } from "./property-record.entity";

export enum AreaType {
	LIVING_AREA = "LIVING_AREA",
	ROOM = "ROOM",
	BATHROOM = "BATHROOM",
	SHED = "SHED",
	CORRIDOR = "CORRIDOR",
	VERANDA = "VERANDA",
	OTHER_ROOM = "OTHER_ROOM",
	GARAGE = "GARAGE",
	MEZZANINE = "MEZZANINE",
	BASEMENT_AREA = "BASEMENT_AREA",
	STORE = "STORE",
}

const schema = "rent_calculator";

@Entity({
	name: "area_rows",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class AreaRow extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "property_record_id" })
	propertyRecordId: string;

	@ManyToOne(
		() => PropertyRecord,
		(record) => record.areaRows,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "property_record_id" })
	propertyRecord: PropertyRecord;

	@Column({ type: "enum", enum: AreaType, name: "area_type" })
	areaType: AreaType;

	@Column({ type: "varchar", name: "house_type", nullable: true })
	houseType?: string;

	@Column({ type: "varchar", name: "area_name", nullable: true })
	areaName?: string;

	@Column({ type: "decimal", name: "length_meters", precision: 10, scale: 3 })
	lengthMeters: number;

	@Column({ type: "decimal", name: "side_meters", precision: 10, scale: 3 })
	sideMeters: number;

	@Column({
		type: "decimal",
		name: "total_area",
		precision: 12,
		scale: 4,
		nullable: true,
	})
	totalArea?: number;

	@Column({
		type: "decimal",
		name: "height_meters",
		precision: 6,
		scale: 3,
		nullable: true,
	})
	heightMeters?: number;

	@Column({ type: "decimal", precision: 6, scale: 4, nullable: true })
	multiplier?: number;

	@Column({
		type: "decimal",
		name: "rental_rate_area",
		precision: 12,
		scale: 4,
		nullable: true,
	})
	rentalRateArea?: number;

	@Column({ type: "integer", name: "sort_order", default: 0 })
	sortOrder: number;
}
