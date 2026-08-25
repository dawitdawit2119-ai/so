import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatedAtMigration1754547735883 implements MigrationInterface {
	name = "CreatedAtMigration1754547735883";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_types" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_types" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_types" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_types" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."seals" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."seals" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."seals" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."seals" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."roles" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."roles" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."roles" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."roles" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" RENAME COLUMN "createdAt" TO "created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" RENAME COLUMN "updatedAt" TO "updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ALTER COLUMN "created_at" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ALTER COLUMN "updated_at" SET DEFAULT now()`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."organization_types" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_types" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_types" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_types" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."seals" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."seals" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."seals" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."seals" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."headers" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."footers" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."employees" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."projects" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."units" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."positions" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."roles" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."roles" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."roles" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."roles" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."users" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);

		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" RENAME COLUMN "created_at" TO "createdAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" RENAME COLUMN "updated_at" TO "updatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ALTER COLUMN "createdAt" SET DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
		);
	}
}
