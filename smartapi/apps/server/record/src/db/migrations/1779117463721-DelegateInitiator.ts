import { MigrationInterface, QueryRunner } from "typeorm";

export class DelegateInitiator1779117463721 implements MigrationInterface {
	name = "DelegateInitiator1779117463721";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "delegate_initiator_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_a9542c36c575e658231bf0d057c" FOREIGN KEY ("delegate_initiator_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_a9542c36c575e658231bf0d057c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "delegate_initiator_id"`,
		);
	}
}
