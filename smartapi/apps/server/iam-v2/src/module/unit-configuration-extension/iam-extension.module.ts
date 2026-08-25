import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UnitConfigurationExtension } from "../../entities/iam/organization-structure/unit-configuration-extension.entity";
import { UnitConfigurationExtensionController } from "./controllers/unit-configuration-extension.controller";
import { UnitConfigurationExtensionRepository } from "./repositories/unit-configuration-extension.repository";
import { UnitConfigurationExtensionService } from "./services/unit-configuration-extension.service";

@Module({
	imports: [TypeOrmModule.forFeature([UnitConfigurationExtension])],
	controllers: [UnitConfigurationExtensionController],
	providers: [
		UnitConfigurationExtensionRepository,
		UnitConfigurationExtensionService,
	],
	exports: [UnitConfigurationExtensionService],
})
export class IamExtensionModule {}
