import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1747400944029 implements MigrationInterface {
	name = "Init1747400944029";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."organization_types" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, CONSTRAINT "UQ_5247a7e18427040848f5024a27c" UNIQUE ("key"), CONSTRAINT "PK_1e086602db2811aa43bfd5ff149" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."employee_positions" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "is_delegate" boolean NOT NULL DEFAULT false, "employee_id" uuid NOT NULL, "position_id" uuid, CONSTRAINT "PK_8544f049d46ad635c8cb2b9fc0c" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."employee_signatures" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "signature" text NOT NULL, "is_current" boolean NOT NULL DEFAULT false, "employee_id" uuid, CONSTRAINT "PK_e3b5e0e0ff574ebbcb6e7313cb6" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."employee_stamps" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "stamp" text NOT NULL, "name" jsonb NOT NULL, "is_current" boolean NOT NULL DEFAULT false, "employee_id" uuid, CONSTRAINT "PK_7447623e3983d908a8fa0bc3446" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."employees" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "username" character varying NOT NULL, "organization_id" uuid NOT NULL, "unit_id" uuid, "user_id" uuid, CONSTRAINT "UQ_31358a1a133482b25fe81b021eb" UNIQUE ("username"), CONSTRAINT "REL_2d83c53c3e553a48dadb9722e3" UNIQUE ("user_id"), CONSTRAINT "PK_b9535a98350d5b26e7eb0c26af4" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."unit_configurations" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "isMultipleDelegationAllowed" boolean NOT NULL DEFAULT false, "unitId" uuid, CONSTRAINT "REL_1dcf4a31e44785bcced1b9ecde" UNIQUE ("unitId"), CONSTRAINT "PK_fe6be95e01855813ca0af3445fb" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."units" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "organization_id" uuid, "parent_unit_id" uuid, CONSTRAINT "UQ_308197c2ebc78ea597a2679adc1" UNIQUE ("key"), CONSTRAINT "PK_5a8f2f064919b587d93936cb223" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."organizations" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "organization_type_id" uuid, CONSTRAINT "UQ_db220d7cec719da00ac553fbb7d" UNIQUE ("key"), CONSTRAINT "PK_6b031fcd0863e3f6b44230163f9" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."positions" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "parent_position_id" uuid, "unit_id" uuid NOT NULL, "organization_id" uuid NOT NULL, CONSTRAINT "UQ_ab76039b87191fa44ba9f5e5fa3" UNIQUE ("key"), CONSTRAINT "PK_17e4e62ccd5749b289ae3fae6f3" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."position_permissions" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "position_id" uuid NOT NULL, "permission_id" uuid NOT NULL, CONSTRAINT "UQ_87ee8f7eef7366389a02ff69f04" UNIQUE ("position_id", "permission_id"), CONSTRAINT "PK_c5f0eafd8bd82887537a19171c5" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."permissions" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, CONSTRAINT "UQ_017943867ed5ceef9c03edd9745" UNIQUE ("key"), CONSTRAINT "PK_920331560282b8bd21bb02290df" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."role_permissions" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "role_id" uuid NOT NULL, "permission_id" uuid NOT NULL, CONSTRAINT "UQ_25d24010f53bb80b78e412c9656" UNIQUE ("role_id", "permission_id"), CONSTRAINT "PK_84059017c90bfcb701b8fa42297" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."roles" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, CONSTRAINT "UQ_a87cf0659c3ac379b339acf36a2" UNIQUE ("key"), CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."user_roles" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "role_id" uuid NOT NULL, CONSTRAINT "UQ_23ed6f04fe43066df08379fd034" UNIQUE ("user_id", "role_id"), CONSTRAINT "PK_8acd5cf26ebd158416f477de799" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."user_credentials" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "password" character varying NOT NULL, "is_active" boolean NOT NULL, CONSTRAINT "PK_5cadc04d03e2d9fe76e1b44eb34" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."user_verifications" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "verification_code" character varying NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "isUsed" boolean NOT NULL, CONSTRAINT "PK_3269a92433d028916ab342b94fb" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."users" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "email" character varying NOT NULL, "sharepoint_id" character varying, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "UQ_db4df070ce3fe3ffa6f43704b40" UNIQUE ("sharepoint_id"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."organization_seals" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "seal" text NOT NULL, "name" jsonb NOT NULL, "isCurrent" boolean NOT NULL DEFAULT false, "employee_id" uuid, CONSTRAINT "PK_e3c48a07ff7575c2aecb1149158" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_aa29183a0652f1a189b9d7bcc9f" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" ADD CONSTRAINT "FK_b0c6d6748d507eb18a32d1a9000" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ADD CONSTRAINT "FK_0d1cd7dc9f7bc876b167a5a1020" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "FK_3d3bc4729062b93fb56b084d786" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "FK_6faca26ba30938d439d9ec33930" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD CONSTRAINT "FK_1dcf4a31e44785bcced1b9ecde1" FOREIGN KEY ("unitId") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ADD CONSTRAINT "FK_477b8c9890c6a2f692c2e1f78ca" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ADD CONSTRAINT "FK_742aaadb0e604d1d113bce8e60e" FOREIGN KEY ("parent_unit_id") REFERENCES "iam"."units"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ADD CONSTRAINT "FK_f167f65259aa800018ffee8454c" FOREIGN KEY ("organization_type_id") REFERENCES "iam"."organization_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_19800b00cfe14b168c39e18b5ac" FOREIGN KEY ("parent_position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_b9d6de5429943d29147024bfe2f" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_558198775d351c94287b370d082" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" ADD CONSTRAINT "FK_f858ea2359eacfd54c5b3edc738" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" ADD CONSTRAINT "FK_a2c37473fb8f9e467cf082c4579" FOREIGN KEY ("permission_id") REFERENCES "iam"."permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" ADD CONSTRAINT "FK_178199805b901ccd220ab7740ec" FOREIGN KEY ("role_id") REFERENCES "iam"."roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" ADD CONSTRAINT "FK_17022daf3f885f7d35423e9971e" FOREIGN KEY ("permission_id") REFERENCES "iam"."permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ADD CONSTRAINT "FK_87b8888186ca9769c960e926870" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ADD CONSTRAINT "FK_b23c65e50a758245a33ee35fda1" FOREIGN KEY ("role_id") REFERENCES "iam"."roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" ADD CONSTRAINT "FK_dd0918407944553611bb3eb3ddc" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" ADD CONSTRAINT "FK_2c6a037273f1cb3e6fdd832db24" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" ADD CONSTRAINT "FK_4b4a4dc52c1c8ce0a60c5e85663" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" DROP CONSTRAINT "FK_4b4a4dc52c1c8ce0a60c5e85663"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" DROP CONSTRAINT "FK_2c6a037273f1cb3e6fdd832db24"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" DROP CONSTRAINT "FK_dd0918407944553611bb3eb3ddc"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" DROP CONSTRAINT "FK_b23c65e50a758245a33ee35fda1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" DROP CONSTRAINT "FK_87b8888186ca9769c960e926870"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" DROP CONSTRAINT "FK_17022daf3f885f7d35423e9971e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."role_permissions" DROP CONSTRAINT "FK_178199805b901ccd220ab7740ec"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" DROP CONSTRAINT "FK_a2c37473fb8f9e467cf082c4579"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_permissions" DROP CONSTRAINT "FK_f858ea2359eacfd54c5b3edc738"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_558198775d351c94287b370d082"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_b9d6de5429943d29147024bfe2f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_19800b00cfe14b168c39e18b5ac"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" DROP CONSTRAINT "FK_f167f65259aa800018ffee8454c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" DROP CONSTRAINT "FK_742aaadb0e604d1d113bce8e60e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" DROP CONSTRAINT "FK_477b8c9890c6a2f692c2e1f78ca"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP CONSTRAINT "FK_1dcf4a31e44785bcced1b9ecde1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "FK_6faca26ba30938d439d9ec33930"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "FK_3d3bc4729062b93fb56b084d786"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" DROP CONSTRAINT "FK_0d1cd7dc9f7bc876b167a5a1020"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" DROP CONSTRAINT "FK_b0c6d6748d507eb18a32d1a9000"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_aa29183a0652f1a189b9d7bcc9f"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."organization_seals"`);
		await queryRunner.query(`DROP TABLE "iam"."users"`);
		await queryRunner.query(`DROP TABLE "iam"."user_verifications"`);
		await queryRunner.query(`DROP TABLE "iam"."user_credentials"`);
		await queryRunner.query(`DROP TABLE "iam"."user_roles"`);
		await queryRunner.query(`DROP TABLE "iam"."roles"`);
		await queryRunner.query(`DROP TABLE "iam"."role_permissions"`);
		await queryRunner.query(`DROP TABLE "iam"."permissions"`);
		await queryRunner.query(`DROP TABLE "iam"."position_permissions"`);
		await queryRunner.query(`DROP TABLE "iam"."positions"`);
		await queryRunner.query(`DROP TABLE "iam"."organizations"`);
		await queryRunner.query(`DROP TABLE "iam"."units"`);
		await queryRunner.query(`DROP TABLE "iam"."unit_configurations"`);
		await queryRunner.query(`DROP TABLE "iam"."employees"`);
		await queryRunner.query(`DROP TABLE "iam"."employee_stamps"`);
		await queryRunner.query(`DROP TABLE "iam"."employee_signatures"`);
		await queryRunner.query(`DROP TABLE "iam"."employee_positions"`);
		await queryRunner.query(`DROP TABLE "iam"."organization_types"`);
	}
}
