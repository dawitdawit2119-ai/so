import { typeormConfig } from "@/so/modules/typeorm/typeorm.config";
import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { runSeeder, Seeder, SeederConstructor } from "typeorm-extension";

@Injectable()
export class DataSeeder implements Seeder {
	public async run(dataSource: DataSource): Promise<any> {
		await dataSource.initialize();

		await dataSource.transaction(async (transactionalEntityManager) => {});

		dataSource.destroy();
	}
}

const dataSource = new DataSource(typeormConfig);
const applicationSeederConstructor: SeederConstructor = DataSeeder;
(async () => {
	await runSeeder(dataSource, applicationSeederConstructor);
})();
