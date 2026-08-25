import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRentCalculatorTables1750000000000
	implements MigrationInterface
{
	name = "CreateRentCalculatorTables1750000000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "rent_calculator"`);

		await queryRunner.query(`
			CREATE TYPE "rent_calculator"."property_records_property_type_enum" AS ENUM('RESIDENTIAL', 'COMMERCIAL')
		`);

		await queryRunner.query(`
			CREATE TABLE "rent_calculator"."property_records" (
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
				"updated_at" TIMESTAMP WITH TIME ZONE,
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"reference_number" character varying NOT NULL,
				"property_type" "rent_calculator"."property_records_property_type_enum" NOT NULL,
				"sub_city" character varying NOT NULL,
				"wereda" character varying NOT NULL,
				"kebele" character varying NOT NULL,
				"house_number" character varying,
				"block" character varying,
				"parcel" character varying,
				"map_number" character varying,
				"building_name" character varying,
				"locality_name" character varying,
				"compound_area_title" numeric(12,4),
				"compound_area_aerial" numeric(12,4),
				"coordinate_x" numeric(14,8),
				"coordinate_y" numeric(14,8),
				"area_grade" integer,
				"area_c1" numeric(5,4),
				"housing_grade" integer,
				"housing_c2" numeric(5,4),
				"floor_number" integer NOT NULL DEFAULT 0,
				"floor_factor" numeric(5,4),
				"total_physical_area" numeric(12,4),
				"total_rental_estimation_area" numeric(12,4),
				"base_rate" numeric(10,2),
				"monthly_rent_usd" numeric(12,2),
				"monthly_rent_etb" numeric(14,2),
				"calculated_by" uuid,
				"calculated_at" TIMESTAMP WITH TIME ZONE,
				CONSTRAINT "UQ_property_records_reference_number" UNIQUE ("reference_number"),
				CONSTRAINT "PK_property_records" PRIMARY KEY ("id")
			)
		`);

		await queryRunner.query(`
			CREATE TYPE "rent_calculator"."area_rows_area_type_enum" AS ENUM(
				'LIVING_AREA', 'ROOM', 'BATHROOM', 'SHED', 'CORRIDOR', 'VERANDA',
				'OTHER_ROOM', 'GARAGE', 'MEZZANINE', 'BASEMENT_AREA', 'STORE'
			)
		`);

		await queryRunner.query(`
			CREATE TABLE "rent_calculator"."area_rows" (
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
				"updated_at" TIMESTAMP WITH TIME ZONE,
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"property_record_id" uuid NOT NULL,
				"area_type" "rent_calculator"."area_rows_area_type_enum" NOT NULL,
				"house_type" character varying,
				"area_name" character varying,
				"length_meters" numeric(10,3) NOT NULL,
				"side_meters" numeric(10,3) NOT NULL,
				"total_area" numeric(12,4),
				"height_meters" numeric(6,3),
				"multiplier" numeric(6,4),
				"rental_rate_area" numeric(12,4),
				"sort_order" integer NOT NULL DEFAULT 0,
				CONSTRAINT "PK_area_rows" PRIMARY KEY ("id"),
				CONSTRAINT "FK_area_rows_property_record" FOREIGN KEY ("property_record_id")
					REFERENCES "rent_calculator"."property_records" ("id") ON DELETE CASCADE
			)
		`);

		await queryRunner.query(`
			CREATE TABLE "rent_calculator"."housing_structure_scores" (
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
				"updated_at" TIMESTAMP WITH TIME ZONE,
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"property_record_id" uuid NOT NULL,
				"category_number" integer NOT NULL,
				"category_name" character varying NOT NULL,
				"selected_materials" jsonb NOT NULL,
				"given_points" numeric(8,4) NOT NULL,
				"category_weight" numeric(6,2) NOT NULL,
				CONSTRAINT "PK_housing_structure_scores" PRIMARY KEY ("id"),
				CONSTRAINT "FK_housing_structure_scores_property_record" FOREIGN KEY ("property_record_id")
					REFERENCES "rent_calculator"."property_records" ("id") ON DELETE CASCADE
			)
		`);

		await queryRunner.query(
			`CREATE INDEX "IDX_property_records_sub_city" ON "rent_calculator"."property_records" ("sub_city")`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_property_records_calculated_at" ON "rent_calculator"."property_records" ("calculated_at")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX "rent_calculator"."IDX_property_records_calculated_at"`,
		);
		await queryRunner.query(
			`DROP INDEX "rent_calculator"."IDX_property_records_sub_city"`,
		);
		await queryRunner.query(
			`DROP TABLE "rent_calculator"."housing_structure_scores"`,
		);
		await queryRunner.query(`DROP TABLE "rent_calculator"."area_rows"`);
		await queryRunner.query(`DROP TABLE "rent_calculator"."property_records"`);
		await queryRunner.query(
			`DROP TYPE "rent_calculator"."area_rows_area_type_enum"`,
		);
		await queryRunner.query(
			`DROP TYPE "rent_calculator"."property_records_property_type_enum"`,
		);
	}
}
