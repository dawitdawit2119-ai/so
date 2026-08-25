import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordSignature1775465870245 implements MigrationInterface {
	name = "RecordSignature1775465870245";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP CONSTRAINT "UQ_660ab0944971464fb8827649dcc"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD CONSTRAINT "UQ_02822bbac152bf2131d961c9456" UNIQUE ("signature_id", "record_content_id", "version", "record_collaborator_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "signature_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "delegator_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "is_delegate" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "teeter_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_6f9996cd2b94d13440b28bb4bf1" FOREIGN KEY ("signature_id") REFERENCES "iam"."employee_signatures"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_4ace488f9cc4bb1f72c9ee52eac" FOREIGN KEY ("delegator_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_6d610d52899935ab09e442d1472" FOREIGN KEY ("teeter_id") REFERENCES "iam"."employee_stamps"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "is_for_your_reference" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP CONSTRAINT "UQ_02822bbac152bf2131d961c9456"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD CONSTRAINT "UQ_660ab0944971464fb8827649dcc" UNIQUE ("signature_id", "record_content_id", "version")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_6d610d52899935ab09e442d1472"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_4ace488f9cc4bb1f72c9ee52eac"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_6f9996cd2b94d13440b28bb4bf1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "teeter_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "is_delegate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "delegator_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "signature_id"`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "is_for_your_reference"`,
		);
	}
}
