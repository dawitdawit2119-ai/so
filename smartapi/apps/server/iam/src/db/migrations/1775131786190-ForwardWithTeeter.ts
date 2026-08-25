import { MigrationInterface, QueryRunner } from "typeorm";

export class ForwardWithTeeter1775131786190 implements MigrationInterface {
	name = "ForwardWithTeeter1775131786190";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "forward_with_teeter_signature" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "forward_with_teeter_signature"`,
		);
	}
}
