import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordBox1748766449801 implements MigrationInterface {
	name = "RecordBox1748766449801";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_a9c86d593d42ce13dcb7c9403f0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP CONSTRAINT "FK_d2c81fe85194b653ed6e10d74c0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" RENAME COLUMN "employee_positoin_id" TO "employee_position_id"`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."incoming_instances" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "status" character varying NOT NULL DEFAULT 'draft', "is_read" boolean NOT NULL DEFAULT false, "parent_assignment_id" uuid, "assigner_id" uuid NOT NULL, "assignee_id" uuid NOT NULL, "record_id" uuid NOT NULL, CONSTRAINT "REL_d357a281dfaaab644b86b4148a" UNIQUE ("record_id"), CONSTRAINT "PK_dbd2f534874fc2a5b8fb0eabce2" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_box" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "status" character varying NOT NULL DEFAULT 'draft', "unit_id" uuid NOT NULL, "record_id" uuid NOT NULL, CONSTRAINT "PK_a05e0cb06ddc2cad9de7fbe562f" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "receiving_unit_ids" text array NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "REL_a9c86d593d42ce13dcb7c9403f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_a9c86d593d42ce13dcb7c9403f0" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_c3e7c11cdf5dbed6457362d6d91" FOREIGN KEY ("assignee_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_f863a55398a22667830123b75cd" FOREIGN KEY ("assigner_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_7ddb2f22602b8efa2e9be43ef37" FOREIGN KEY ("parent_assignment_id") REFERENCES "record"."incoming_instances"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_d357a281dfaaab644b86b4148a2" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD CONSTRAINT "FK_fff8f21422cc9178f0874be767d" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ADD CONSTRAINT "FK_7a5d189c82b8ffec39837c61587" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ADD CONSTRAINT "FK_5fd1ead3b9dca61002790a41d94" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" DROP CONSTRAINT "FK_5fd1ead3b9dca61002790a41d94"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" DROP CONSTRAINT "FK_7a5d189c82b8ffec39837c61587"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP CONSTRAINT "FK_fff8f21422cc9178f0874be767d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_d357a281dfaaab644b86b4148a2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_7ddb2f22602b8efa2e9be43ef37"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_f863a55398a22667830123b75cd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_c3e7c11cdf5dbed6457362d6d91"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_a9c86d593d42ce13dcb7c9403f0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "REL_a9c86d593d42ce13dcb7c9403f" UNIQUE ("record_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "receiving_unit_ids"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_box"`);
		await queryRunner.query(`DROP TABLE "record"."incoming_instances"`);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" RENAME COLUMN "employee_position_id" TO "employee_positoin_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD CONSTRAINT "FK_d2c81fe85194b653ed6e10d74c0" FOREIGN KEY ("employee_positoin_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_a9c86d593d42ce13dcb7c9403f0" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}
}
