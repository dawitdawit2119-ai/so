import { MigrationInterface, QueryRunner } from "typeorm";

export class IsForYourReference1780055652235 implements MigrationInterface {
	name = "IsForYourReference1780055652235";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" ADD "is_for_your_reference" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" DROP COLUMN "is_for_your_reference"`,
		);
	}
}
