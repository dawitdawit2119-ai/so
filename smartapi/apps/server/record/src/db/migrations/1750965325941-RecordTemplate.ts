import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordTemplate1750965325941 implements MigrationInterface {
	name = "RecordTemplate1750965325941";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "body" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_368a8438202f8221cccc7f0f300"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_7377885b6129edbe908136d8536"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "initiator_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "unit_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_368a8438202f8221cccc7f0f300" FOREIGN KEY ("initiator_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_7377885b6129edbe908136d8536" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_7377885b6129edbe908136d8536"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_368a8438202f8221cccc7f0f300"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "unit_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "initiator_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_7377885b6129edbe908136d8536" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_368a8438202f8221cccc7f0f300" FOREIGN KEY ("initiator_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "body" SET NOT NULL`,
		);
	}
}
