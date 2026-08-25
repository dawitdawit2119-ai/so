import { MigrationInterface, QueryRunner } from "typeorm";

export class Delegation1763019890239 implements MigrationInterface {
	name = "Delegation1763019890239";

	public async up(queryRunner: QueryRunner): Promise<void> {
		// await queryRunner.query(
		// 	`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_82181264cc89ae3fccb457e2787"`,
		// );
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_82181264cc89ae3fccb457e2787" FOREIGN KEY ("delegation_letter_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
