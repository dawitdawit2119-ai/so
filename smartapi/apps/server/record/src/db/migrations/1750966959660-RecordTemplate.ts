import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordTemplate1750966959660 implements MigrationInterface {
	name = "RecordTemplate1750966959660";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "isUploadCompleted" boolean`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "isUploadCompleted"`,
		);
	}
}
