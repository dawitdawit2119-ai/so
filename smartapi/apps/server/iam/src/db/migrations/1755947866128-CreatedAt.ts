import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatedAt1755947866128 implements MigrationInterface {
	name = "CreatedAt1755947866128";

	public async up(queryRunner: QueryRunner): Promise<void> {
		// List of all tables to update
		const tables = [
			"default_units",
			"organization_types",
			"employee_signatures",
			"seals",
			"headers",
			"footers",
			"employee_stamps",
			"employee_positions",
			"employees",
			"unit_configurations",
			"projects",
			"units",
			"organizations",
			"position_types",
			"position_type_permissions",
			"position_configurations",
			"positions",
			"position_permissions",
			"permissions",
			"role_permissions",
			"roles",
			"user_roles",
			"user_credentials",
			"user_verifications",
			"documentary_requirements",
			"user_documents",
			"users",
			"notifications",
		];

		for (const table of tables) {
			// Update created_at column
			await queryRunner.query(`
				ALTER TABLE "iam"."${table}"
				ALTER COLUMN "created_at"
				TYPE TIMESTAMP WITH TIME ZONE
				USING "created_at" AT TIME ZONE 'UTC'
			`);

			// Update updated_at column (if it exists and has data)
			await queryRunner.query(`
				ALTER TABLE "iam"."${table}"
				ALTER COLUMN "updated_at"
				TYPE TIMESTAMP WITH TIME ZONE
				USING "updated_at" AT TIME ZONE 'UTC'
			`);
		}
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		const tables = [
			"default_units",
			"organization_types",
			"employee_signatures",
			"seals",
			"headers",
			"footers",
			"employee_stamps",
			"employee_positions",
			"employees",
			"unit_configurations",
			"projects",
			"units",
			"organizations",
			"position_types",
			"position_type_permissions",
			"position_configurations",
			"positions",
			"position_permissions",
			"permissions",
			"role_permissions",
			"roles",
			"user_roles",
			"user_credentials",
			"user_verifications",
			"documentary_requirements",
			"user_documents",
			"users",
			"notifications",
		];

		for (const table of tables) {
			// Revert created_at column
			await queryRunner.query(`
				ALTER TABLE "iam"."${table}"
				ALTER COLUMN "created_at"
				TYPE TIMESTAMP
				USING "created_at"::timestamp
			`);

			// Revert updated_at column
			await queryRunner.query(`
				ALTER TABLE "iam"."${table}"
				ALTER COLUMN "updated_at"
				TYPE TIMESTAMP
				USING "updated_at"::timestamp
			`);
		}
	}
}
