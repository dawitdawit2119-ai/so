import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLocationGrades1750000000001 implements MigrationInterface {
	name = "AddLocationGrades1750000000001";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			CREATE TABLE "rent_calculator"."location_grades" (
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
				"updated_at" TIMESTAMP WITH TIME ZONE,
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"sub_city" character varying NOT NULL,
				"wereda" character varying,
				"kebele" character varying,
				"grade" integer NOT NULL,
				"c1" numeric(5,4) NOT NULL,
				"description" character varying,
				CONSTRAINT "PK_location_grades" PRIMARY KEY ("id")
			)
		`);

		await queryRunner.query(`
			CREATE INDEX "IDX_location_grades_sub_city" ON "rent_calculator"."location_grades" ("sub_city")
		`);

		// Seed default Addis Ababa sub-city grades
		await queryRunner.query(`
			INSERT INTO "rent_calculator"."location_grades" ("sub_city", "grade", "c1", "description") VALUES
				('Bole', 1, 0.0, 'Prime commercial zone'),
				('Yeka', 1, 0.0, 'Prime residential/commercial zone'),
				('Kirkos', 1, 0.0, 'Central business district'),
				('Lideta', 1, 0.0, 'Central zone'),
				('Nifas Silk-Lafto', 2, 0.1, 'Secondary zone'),
				('Kolfe Keranio', 2, 0.1, 'Secondary zone'),
				('Gulele', 2, 0.1, 'Secondary zone'),
				('Akaky Kaliti', 3, 0.2, 'Peripheral zone'),
				('Lemi-Kura', 3, 0.2, 'Peripheral zone'),
				('Addis Ketema', 4, 0.3, 'Outer zone')
		`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX "rent_calculator"."IDX_location_grades_sub_city"`,
		);
		await queryRunner.query(`DROP TABLE "rent_calculator"."location_grades"`);
	}
}
