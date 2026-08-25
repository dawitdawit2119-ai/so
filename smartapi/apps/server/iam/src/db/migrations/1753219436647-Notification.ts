import { MigrationInterface, QueryRunner } from "typeorm";

export class Notification1753219436647 implements MigrationInterface {
	name = "Notification1753219436647";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP COLUMN "subject"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD "subject" jsonb NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP COLUMN "content"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD "content" jsonb`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP COLUMN "content"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD "content" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP COLUMN "subject"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD "subject" text NOT NULL`,
		);
	}
}
