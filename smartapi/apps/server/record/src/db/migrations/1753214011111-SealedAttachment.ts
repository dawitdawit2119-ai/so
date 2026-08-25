import { MigrationInterface, QueryRunner } from "typeorm";

export class SealedAttachment1753214011111 implements MigrationInterface {
	name = "SealedAttachment1753214011111";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "dispatched_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "dispatched_by_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_78465cce68e322bfcccebbe7089" FOREIGN KEY ("dispatched_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_78465cce68e322bfcccebbe7089"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "dispatched_by_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "dispatched_at"`,
		);
	}
}
