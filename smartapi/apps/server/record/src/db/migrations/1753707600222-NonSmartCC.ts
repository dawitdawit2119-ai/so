import { MigrationInterface, QueryRunner } from "typeorm";

export class NonSmartCC1753707600222 implements MigrationInterface {
	name = "NonSmartCC1753707600222";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD "delegator_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD CONSTRAINT "FK_d820faf362f562f1ff04c7d4b20" FOREIGN KEY ("delegator_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP CONSTRAINT "FK_d820faf362f562f1ff04c7d4b20"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP COLUMN "delegator_id"`,
		);
	}
}
