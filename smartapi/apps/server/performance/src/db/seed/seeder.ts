import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { runSeeder, Seeder, SeederConstructor } from "typeorm-extension";

@Injectable()
export class DataSeeder implements Seeder {
	public async run(dataSource: DataSource): Promise<void> {
		await dataSource.initialize();

		await dataSource.transaction(async (manager) => {});

		await dataSource.destroy();
	}
}

// Run the seeder
import { typeormConfig } from "@/so/modules/typeorm/typeorm.config";
const dataSource = new DataSource(typeormConfig);
const applicationSeederConstructor: SeederConstructor = DataSeeder;

(async () => {
	await runSeeder(dataSource, applicationSeederConstructor);
})();
