import { MigrationInterface, QueryRunner } from "typeorm";

export class OutgoingHistories1749155295905 implements MigrationInterface {
	name = "OutgoingHistories1749155295905";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_40a229873d80036ab4c2a35a885"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ALTER COLUMN "current_step_id" DROP NOT NULL`,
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
			`ALTER TABLE "record"."outgoing_instance" ALTER COLUMN "current_step_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_40a229873d80036ab4c2a35a885" FOREIGN KEY ("current_step_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
