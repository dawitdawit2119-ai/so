import { Tenant } from "@/so/entities/booking/tenant.entity";
import { typeormConfig } from "@/so/modules/typeorm/typeorm.config";
import { Injectable } from "@nestjs/common";
import { DataSource, Repository, EntityManager } from "typeorm";
import { runSeeder, Seeder, SeederConstructor } from "typeorm-extension";
import { seedAdwaTenant } from "./tenant.seed";

@Injectable()
export class DataSeeder implements Seeder {
	public async run(dataSource: DataSource): Promise<any> {
		await dataSource.initialize();

		await dataSource.transaction(
			async (transactionalEntityManager: EntityManager) => {
				const tenantRepository: Repository<Tenant> =
					transactionalEntityManager.getRepository(Tenant);

				const tenantSeeded = await tenantRepository.count({});

				if (tenantSeeded > 0) {
					console.log("Tenant already seeded, skipping...");
					return;
				}

				await tenantRepository.insert(seedAdwaTenant);
			},
		);
		dataSource.destroy();
	}
}

const dataSource = new DataSource(typeormConfig);
const applicationSeederConstructor: SeederConstructor = DataSeeder;
(async () => {
	await runSeeder(dataSource, applicationSeederConstructor);
})();
