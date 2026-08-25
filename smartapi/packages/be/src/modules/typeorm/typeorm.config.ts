import * as dotenv from "dotenv";
import { DataSource, type DataSourceOptions } from "typeorm";
import type { SeederOptions } from "typeorm-extension";
dotenv.config({ path: ".env" });

const pathPrefix = `apps/server/${process.env.APP_NAME}`;

const isServer = process.env.DEPLOYMENT_DEVICE === "server";
console.log("isServer:", isServer);
const envPrefix = isServer ? `/app/apps/server/${process.env.APP_NAME}/` : "";

export const typeormConfig = {
	type: "postgres",
	host: process.env.DATABASE_HOST,
	port: Number(process.env.DATABASE_PORT),
	database: process.env.DATABASE_NAME,
	username: process.env.DATABASE_USER,
	password: process.env.DATABASE_PASSWORD,
	schema: process.env.DATABASE_SCHEMA,
	entities: [
		`${envPrefix}dist/packages/be/src/entities/**/**/*.entity.{ts,js}`,
	],
	migrations: [`${envPrefix}dist/${pathPrefix}/src/db/migrations/*.{ts,js}`],
	subscribers: [`${envPrefix}dist/${pathPrefix}/src/db/subscribers/*.{ts,js}`],
	migrationsRun: process.env.MIGRATIONS_RUN === "true",
	seeds: [`${envPrefix}dist/${pathPrefix}/src/db/seeders/**.seeder.{ts,js}`],
	migrationsTableName: "typeorm_migrations",
	logger: "advanced-console",
	logging: "all",
	// invalidWhereValuesBehavior: {
	// 	null: "sql-null",
	// 	undefined: "throw",
	// },
	synchronize: process.env.DATABASE_SYNC === "true",
	autoLoadEntities: true,
} as DataSourceOptions & SeederOptions;

const dataSource = new DataSource(typeormConfig);

export default dataSource;
