import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatedAtMigration1754547699942 implements MigrationInterface {
	name = "CreatedAtMigration1754547699942";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_statuses" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_statuses" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_types" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_types" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);

		// Set defaults for all created_at columns
		await queryRunner.query(
			`ALTER TABLE "record"."record_statuses" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_types" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);

		// Set defaults for all updated_at columns
		await queryRunner.query(
			`ALTER TABLE "record"."record_statuses" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_types" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_statuses" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_statuses" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_types" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_types" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);

		// Restore defaults for all createdAt columns
		await queryRunner.query(
			`ALTER TABLE "record"."record_statuses" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_types" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);

		// Restore defaults for all updatedAt columns
		await queryRunner.query(
			`ALTER TABLE "record"."record_statuses" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_types" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
	}
}
