import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatedAt1755947762808 implements MigrationInterface {
	name = "CreatedAt1755947762808";

	public async up(queryRunner: QueryRunner): Promise<void> {
		// List of all tables in the record schema to update
		const tables = [
			"record_statuses",
			"record_box",
			"record_prefixes",
			"record_suffixes",
			"record_types",
			"record_signatures",
			"record_collaborators",
			"outgoing_history",
			"outgoing_instance",
			"record_receiver_units",
			"incoming_instances",
			"records",
			"record_receiver_employees",
			"record_receiver_positions",
			"record_ccs",
			"record_attachments",
			"record_templates",
			"record_contents",
			"record_stamps",
		];

		for (const table of tables) {
			// Update created_at column
			await queryRunner.query(`
                ALTER TABLE "record"."${table}"
                ALTER COLUMN "created_at"
                TYPE TIMESTAMP WITH TIME ZONE
                USING "created_at" AT TIME ZONE 'UTC'
            `);

			// Update updated_at column
			await queryRunner.query(`
                ALTER TABLE "record"."${table}"
                ALTER COLUMN "updated_at"
                TYPE TIMESTAMP WITH TIME ZONE
                USING "updated_at" AT TIME ZONE 'UTC'
            `);
		}
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		const tables = [
			"record_statuses",
			"record_box",
			"record_prefixes",
			"record_suffixes",
			"record_types",
			"record_signatures",
			"record_collaborators",
			"outgoing_history",
			"outgoing_instance",
			"record_receiver_units",
			"incoming_instances",
			"records",
			"record_receiver_employees",
			"record_receiver_positions",
			"record_ccs",
			"record_attachments",
			"record_templates",
			"record_contents",
			"record_stamps",
		];

		for (const table of tables) {
			// Revert created_at column
			await queryRunner.query(`
                ALTER TABLE "record"."${table}"
                ALTER COLUMN "created_at"
                TYPE TIMESTAMP
                USING "created_at"::timestamp
            `);

			// Revert updated_at column
			await queryRunner.query(`
                ALTER TABLE "record"."${table}"
                ALTER COLUMN "updated_at"
                TYPE TIMESTAMP
                USING "updated_at"::timestamp
            `);
		}
	}
}
