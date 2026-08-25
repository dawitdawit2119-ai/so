import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordViewer1761267016268 implements MigrationInterface {
	name = "RecordViewer1761267016268";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_4c454fc5c516255979b88dc0407"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_afd2b2564313e276d966517316f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP COLUMN "userId"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP COLUMN "positionId"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP COLUMN "user_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD "user_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP COLUMN "position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD "position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_64fdbbf58db9ccef32249372d7e" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_2722b01fdb12c8da9a172b46ba5" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_2722b01fdb12c8da9a172b46ba5"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_64fdbbf58db9ccef32249372d7e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP COLUMN "position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD "position_id" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP COLUMN "user_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD "user_id" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD "positionId" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD "userId" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_afd2b2564313e276d966517316f" FOREIGN KEY ("positionId") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_4c454fc5c516255979b88dc0407" FOREIGN KEY ("userId") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
