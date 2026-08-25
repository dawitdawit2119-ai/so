import { Injectable } from "@nestjs/common";
import type {
	TypeOrmModuleOptions,
	TypeOrmOptionsFactory,
} from "@nestjs/typeorm";
import type { SeederOptions } from "typeorm-extension";
import { typeormConfig } from "./typeorm.config";

@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
	public createTypeOrmOptions(): TypeOrmModuleOptions & SeederOptions {
		return typeormConfig;
	}
}
