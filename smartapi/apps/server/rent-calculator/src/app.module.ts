import { TypeOrmConfigService } from "@/so/modules/typeorm/typeorm.service";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SharedAuthModule } from "@/so/modules/auth/shared-auth.module";
import { RentCalculatorModule } from "./module/rent-calculator/rent-calculator.module";

@Module({
	imports: [
		TypeOrmModule.forRootAsync({
			useClass: TypeOrmConfigService,
		}),
		SharedAuthModule,
		RentCalculatorModule,
	],
	controllers: [],
	providers: [],
})
export class AppModule {}
