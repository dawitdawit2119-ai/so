import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordBox1748767913143 implements MigrationInterface {
	name = "RecordBox1748767913143";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_d357a281dfaaab644b86b4148a2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "REL_d357a281dfaaab644b86b4148a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_d357a281dfaaab644b86b4148a2" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_d357a281dfaaab644b86b4148a2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "REL_d357a281dfaaab644b86b4148a" UNIQUE ("record_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_d357a281dfaaab644b86b4148a2" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
