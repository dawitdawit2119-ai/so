import { MigrationInterface, QueryRunner } from "typeorm";

export class PreferedLanguage1748613773330 implements MigrationInterface {
	name = "PreferedLanguage1748613773330";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_40a229873d80036ab4c2a35a885"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" RENAME COLUMN "prefered_language" TO "preferred_language"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "status" character varying NOT NULL DEFAULT 'active'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "is_current" boolean NOT NULL DEFAULT true`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_40a229873d80036ab4c2a35a885" FOREIGN KEY ("current_step_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_40a229873d80036ab4c2a35a885"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "is_current"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "status"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" RENAME COLUMN "preferred_language" TO "prefered_language"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_40a229873d80036ab4c2a35a885" FOREIGN KEY ("current_step_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
