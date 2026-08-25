import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PropertyRecord } from "@/so/entities/rent-calculator/property-record.entity";
import { AreaRow } from "@/so/entities/rent-calculator/area-row.entity";
import { HousingStructureScore } from "@/so/entities/rent-calculator/housing-structure-score.entity";
import { LocationGrade } from "@/so/entities/rent-calculator/location-grade.entity";
import { RentCalculatorController } from "./controllers/rent-calculator.controller";
import { RentCalculatorService } from "./services/rent-calculator.service";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			PropertyRecord,
			AreaRow,
			HousingStructureScore,
			LocationGrade,
		]),
	],
	controllers: [RentCalculatorController],
	providers: [RentCalculatorService],
	exports: [RentCalculatorService],
})
export class RentCalculatorModule {}
