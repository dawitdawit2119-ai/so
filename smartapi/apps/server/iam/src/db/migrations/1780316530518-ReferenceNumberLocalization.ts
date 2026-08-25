import { MigrationInterface, QueryRunner } from "typeorm";

export class ReferenceNumberLocalization1780316530518
	implements MigrationInterface
{
	name = "ReferenceNumberLocalization1780316530518";

	public async up(queryRunner: QueryRunner): Promise<void> {
		// Temporary columns
		await queryRunner.query(`
      ALTER TABLE iam.unit_configurations
      ADD COLUMN tmp_reference_number_prefix varchar,
      ADD COLUMN tmp_external_reference_number_prefix varchar,
      ADD COLUMN tmp_internal_memo_reference_number_prefix varchar
    `);

		// Backup existing data
		await queryRunner.query(`
      UPDATE iam.unit_configurations
      SET
        tmp_reference_number_prefix = reference_number_prefix,
        tmp_external_reference_number_prefix = external_reference_number_prefix,
        tmp_internal_memo_reference_number_prefix = internal_memo_reference_number_prefix
    `);

		// Recreate columns as jsonb
		await queryRunner.query(`
      ALTER TABLE iam.unit_configurations
      DROP COLUMN reference_number_prefix,
      DROP COLUMN external_reference_number_prefix,
      DROP COLUMN internal_memo_reference_number_prefix
    `);

		await queryRunner.query(`
      ALTER TABLE iam.unit_configurations
      ADD COLUMN reference_number_prefix jsonb,
      ADD COLUMN external_reference_number_prefix jsonb,
      ADD COLUMN internal_memo_reference_number_prefix jsonb
    `);

		// Restore data in localized format
		await queryRunner.query(`
      UPDATE iam.unit_configurations
      SET
        reference_number_prefix =
          CASE
            WHEN tmp_reference_number_prefix IS NULL THEN NULL
            ELSE jsonb_build_object('am', tmp_reference_number_prefix)
          END,
        external_reference_number_prefix =
          CASE
            WHEN tmp_external_reference_number_prefix IS NULL THEN NULL
            ELSE jsonb_build_object('am', tmp_external_reference_number_prefix)
          END,
        internal_memo_reference_number_prefix =
          CASE
            WHEN tmp_internal_memo_reference_number_prefix IS NULL THEN NULL
            ELSE jsonb_build_object('am', tmp_internal_memo_reference_number_prefix)
          END
    `);

		// Remove temp columns
		await queryRunner.query(`
      ALTER TABLE iam.unit_configurations
      DROP COLUMN tmp_reference_number_prefix,
      DROP COLUMN tmp_external_reference_number_prefix,
      DROP COLUMN tmp_internal_memo_reference_number_prefix
    `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
      ALTER TABLE iam.unit_configurations
      ADD COLUMN tmp_reference_number_prefix jsonb,
      ADD COLUMN tmp_external_reference_number_prefix jsonb,
      ADD COLUMN tmp_internal_memo_reference_number_prefix jsonb
    `);

		await queryRunner.query(`
      UPDATE iam.unit_configurations
      SET
        tmp_reference_number_prefix = reference_number_prefix,
        tmp_external_reference_number_prefix = external_reference_number_prefix,
        tmp_internal_memo_reference_number_prefix = internal_memo_reference_number_prefix
    `);

		await queryRunner.query(`
      ALTER TABLE iam.unit_configurations
      DROP COLUMN reference_number_prefix,
      DROP COLUMN external_reference_number_prefix,
      DROP COLUMN internal_memo_reference_number_prefix
    `);

		await queryRunner.query(`
      ALTER TABLE iam.unit_configurations
      ADD COLUMN reference_number_prefix varchar,
      ADD COLUMN external_reference_number_prefix varchar,
      ADD COLUMN internal_memo_reference_number_prefix varchar
    `);

		await queryRunner.query(`
      UPDATE iam.unit_configurations
      SET
        reference_number_prefix = tmp_reference_number_prefix->>'am',
        external_reference_number_prefix = tmp_external_reference_number_prefix->>'am',
        internal_memo_reference_number_prefix = tmp_internal_memo_reference_number_prefix->>'am'
    `);

		await queryRunner.query(`
      ALTER TABLE iam.unit_configurations
      DROP COLUMN tmp_reference_number_prefix,
      DROP COLUMN tmp_external_reference_number_prefix,
      DROP COLUMN tmp_internal_memo_reference_number_prefix
    `);
	}
}
