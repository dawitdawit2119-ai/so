import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordStatus1748352664081 implements MigrationInterface {
	name = "RecordStatus1748352664081";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_771a858c019dceeed4e410e4629"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "status" SET DEFAULT 'Draft'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_771a858c019dceeed4e410e4629" FOREIGN KEY ("status") REFERENCES "record"."record_statuses"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_771a858c019dceeed4e410e4629"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "status" DROP DEFAULT`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_771a858c019dceeed4e410e4629" FOREIGN KEY ("status") REFERENCES "record"."record_statuses"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}
}
