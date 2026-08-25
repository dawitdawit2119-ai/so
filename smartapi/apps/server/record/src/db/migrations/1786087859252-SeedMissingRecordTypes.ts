import { MigrationInterface, QueryRunner } from "typeorm";

export class SeedMissingRecordTypes1786087859252 implements MigrationInterface {
	name = "SeedMissingRecordTypes1786087859252";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			INSERT INTO "record"."record_types" ("key", "name", "description")
			VALUES
				('external', '{"en":"External Letter","am":"የዉጪ ደብዳቤ"}', '{"en":"External record type","am":"ወጪ ደብዳቤ ዓይነት"}'),
				('internal', '{"en":"Internal Letter","am":"የዉስጥ ደብዳቤ"}', '{"en":"Internal record type","am":"ውስጣዊ ደብዳቤ ዓይነት"}'),
				('internal_memo', '{"en":"Internal Memo","am":"የዉስጥ ማስታወሻ"}', '{"en":"Internal memo record type","am":"ውስጣዊ መልእክት ደብዳቤ ዓይነት"}'),
				('branch', '{"en":"Branch","am":"ቅርንጫፍ"}', '{"en":"Branch record type","am":"ቅርንጫፍ ደብዳቤ ዓይነት"}'),
				('bank', '{"en":"Bank","am":"ባንክ"}', '{"en":"Bank record type","am":"የባንክ ደብዳቤ ዓይነት"}'),
				('non_smart_user', '{"en":"Non Smart Office User","am":"የስማርት ቢሮ ተጠቃሊ ያይደለ"}', '{"en":"Non Smart Office User type","am":"የስማርት ቢሮ ተጠቃሊ ያይደለ"}'),
				('external_non_smart_user', '{"en":"External Non-Smart Office User","am":"የውጭ ያልስማርት ቢሮ ተጠቃሚ"}', '{"en":"Represents a user who is not part of the Smart Office system","am":"ከስማርት ቢሮ ስርዓት ውጭ ያለ ተጠቃሚን የሚወክል"}'),
				('direct', '{"en":"Direct","am":"ቀጥታ"}', '{"en":"Direct record type","am":"ቀጥታ ደብዳቤ ዓይነት"}')
			ON CONFLICT ("key") DO NOTHING
		`);
	}

	public async down(_queryRunner: QueryRunner): Promise<void> {
		// Preserve rows because they may be referenced by records in production.
	}
}
