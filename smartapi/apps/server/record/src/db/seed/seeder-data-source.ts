import * as path from "path";
import { DataSource, type DataSourceOptions } from "typeorm";
import type { SeederOptions } from "typeorm-extension";
import { typeormConfig } from "@/so/modules/typeorm/typeorm.config";

// Seeder DataSource uses compiled entity .js files only (not raw .ts globs).
export function createSeederDataSource(): DataSource {
	process.env.APP_NAME ??= "record";

	const entityBase = path.join(process.cwd(), "dist/packages/be/src/entities");

	const config: DataSourceOptions & SeederOptions = {
		...(typeormConfig as DataSourceOptions & SeederOptions),
		entities: [path.join(entityBase, "**/**/*.entity.js")],
		subscribers: [],
	};

	return new DataSource(config);
}
