import { MigrationInterface, QueryRunner } from "typeorm";

export class FixReferenceNumberPrefixDoubleEncoding1780383000000
	implements MigrationInterface
{
	name = "FixReferenceNumberPrefixDoubleEncoding1780383000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		// ReferenceNumberLocalization was applied twice on some environments,
		// wrapping already-localized jsonb values inside another { am: ... } layer.
		const fixColumn = (column: string) => `
      UPDATE iam.unit_configurations
      SET ${column} = (${column}->>'am')::jsonb
      WHERE ${column} IS NOT NULL
        AND jsonb_typeof(${column}->'am') = 'string'
        AND (${column}->>'am') LIKE '{%'
        AND ((${column}->>'am')::jsonb ? 'am')
    `;

		await queryRunner.query(fixColumn("reference_number_prefix"));
		await queryRunner.query(fixColumn("external_reference_number_prefix"));
		await queryRunner.query(fixColumn("internal_memo_reference_number_prefix"));
	}

	public async down(_queryRunner: QueryRunner): Promise<void> {
		// Data fix is not safely reversible.
	}
}
