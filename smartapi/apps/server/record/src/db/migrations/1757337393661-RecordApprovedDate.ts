import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordApprovedDate1757337393661 implements MigrationInterface {
	name = "RecordApprovedDate1757337393661";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "has_seen" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "seen_at" TIMESTAMP WITH TIME ZONE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "seen_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "has_seen"`,
		);
	}
}
