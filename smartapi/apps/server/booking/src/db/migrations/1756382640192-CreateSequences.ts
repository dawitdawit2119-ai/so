import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateSequences1756382640192 implements MigrationInterface {
	name = "CreateSequences1756382640192";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            CREATE SCHEMA IF NOT EXISTS booking;
        `);

		await queryRunner.query(`
            CREATE SEQUENCE IF NOT EXISTS booking.crv_number_seq
            START WITH 1
            INCREMENT BY 1
            NO MINVALUE
            NO MAXVALUE
            CACHE 1;
        `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            DROP SEQUENCE IF EXISTS booking.crv_number_seq;
        `);
	}
}
