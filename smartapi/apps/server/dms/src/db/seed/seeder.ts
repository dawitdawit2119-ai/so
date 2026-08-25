import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { Seeder } from "typeorm-extension";

/** Registered in AppModule; run manually via typeorm-extension CLI, not on API boot. */
@Injectable()
export class DataSeeder implements Seeder {
	public async run(dataSource: DataSource): Promise<void> {
		await dataSource.initialize();
		dataSource.destroy();
	}
}
