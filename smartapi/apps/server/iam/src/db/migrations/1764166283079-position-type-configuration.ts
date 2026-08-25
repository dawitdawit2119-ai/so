import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionTypeConfiguration1764166283079
	implements MigrationInterface
{
	name = "PositionTypeConfiguration1764166283079";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."position_type_configuration" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "organization_id" uuid, "position_type_id" uuid NOT NULL, "timeframe" character varying NOT NULL DEFAULT 'yearly', CONSTRAINT "UQ_bab9de5f76de34553a4a800b5aa" UNIQUE ("organization_id", "position_type_id", "timeframe"), CONSTRAINT "PK_6e2ff6a5b1512a7ae589bd57fd9" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_configuration" ADD CONSTRAINT "FK_cad36518c5a4e799a9c11184a4c" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_configuration" ADD CONSTRAINT "FK_0280c807114461495f0a3de9bdb" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_configuration" DROP CONSTRAINT "FK_0280c807114461495f0a3de9bdb"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_configuration" DROP CONSTRAINT "FK_cad36518c5a4e799a9c11184a4c"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."position_type_configuration"`);
	}
}
