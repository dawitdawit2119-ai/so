import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Put,
	Query,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { RentCalculatorService } from "../services/rent-calculator.service";
import { CalculateCommercialRentDto } from "../dtos/calculate-commercial-rent.dto";
import { CalculateResidentialRentDto } from "../dtos/calculate-residential-rent.dto";
import { SaveRecordDto } from "../dtos/save-record.dto";
import { RentCalculatorQueryDto } from "../dtos/rent-calculator-query.dto";
import { LocationGradeDto } from "../dtos/location-grade.dto";

@ApiTags("Rent Calculator")
@ApiBearerAuth()
@Controller({ path: "rent-calculator", version: "1" })
export class RentCalculatorController {
	constructor(private readonly rentCalculatorService: RentCalculatorService) {}

	// ─── Calculation ──────────────────────────────────────────────────────────

	@Post("calculate/commercial")
	@ApiOperation({ summary: "Calculate monthly rent for a commercial property" })
	calculateCommercial(@Body() dto: CalculateCommercialRentDto) {
		return this.rentCalculatorService.calculateCommercialRent(dto);
	}

	@Post("calculate/residential")
	@ApiOperation({
		summary: "Calculate monthly rent for a residential property",
	})
	calculateResidential(@Body() dto: CalculateResidentialRentDto) {
		return this.rentCalculatorService.calculateResidentialRent(dto);
	}

	// ─── Stats ────────────────────────────────────────────────────────────────

	@Get("stats")
	@ApiOperation({ summary: "Get aggregate statistics for the rent calculator" })
	getStats() {
		return this.rentCalculatorService.getStats();
	}

	// ─── Property Records CRUD ────────────────────────────────────────────────

	@Post("records")
	@ApiOperation({ summary: "Save a rent calculation record" })
	saveRecord(@Body() dto: SaveRecordDto, @CurrentUser() user: { id: string }) {
		return this.rentCalculatorService.saveRecord(dto, user?.id);
	}

	@Get("records")
	@ApiOperation({ summary: "Get paginated list of rent calculation records" })
	findAll(@Query() query: RentCalculatorQueryDto) {
		return this.rentCalculatorService.findAll(query);
	}

	@Get("records/:id")
	@ApiOperation({ summary: "Get a single rent calculation record" })
	findOne(@Param("id") id: string) {
		return this.rentCalculatorService.findOne(id);
	}

	@Put("records/:id")
	@ApiOperation({ summary: "Update an existing rent calculation record" })
	updateRecord(@Param("id") id: string, @Body() dto: SaveRecordDto) {
		return this.rentCalculatorService.updateRecord(id, dto);
	}

	@Delete("records/:id")
	@ApiOperation({ summary: "Delete a rent calculation record" })
	async deleteRecord(@Param("id") id: string) {
		await this.rentCalculatorService.deleteRecord(id);
		return { message: "Record deleted successfully" };
	}

	// ─── Location Grades CRUD ─────────────────────────────────────────────────

	@Get("location-grades")
	@ApiOperation({ summary: "List all location grades" })
	getLocationGrades() {
		return this.rentCalculatorService.getLocationGrades();
	}

	@Post("location-grades")
	@ApiOperation({ summary: "Create a location grade entry" })
	createLocationGrade(@Body() dto: LocationGradeDto) {
		return this.rentCalculatorService.createLocationGrade(dto);
	}

	@Put("location-grades/:id")
	@ApiOperation({ summary: "Update a location grade entry" })
	updateLocationGrade(@Param("id") id: string, @Body() dto: LocationGradeDto) {
		return this.rentCalculatorService.updateLocationGrade(id, dto);
	}

	@Delete("location-grades/:id")
	@ApiOperation({ summary: "Delete a location grade entry" })
	async deleteLocationGrade(@Param("id") id: string) {
		await this.rentCalculatorService.deleteLocationGrade(id);
		return { message: "Location grade deleted successfully" };
	}

	// ─── Lookup & Reference Data ──────────────────────────────────────────────

	@Get("location-grade")
	@ApiOperation({ summary: "Look up location grade for an address" })
	locationGrade(
		@Query("subCity") subCity: string,
		@Query("wereda") wereda: string,
		@Query("kebele") kebele: string,
	) {
		return this.rentCalculatorService.lookupLocationGrade(
			subCity,
			wereda,
			kebele,
		);
	}

	@Get("housing-materials")
	@IsPublic()
	@ApiOperation({
		summary: "Get housing material categories and coefficients (public)",
	})
	housingMaterials() {
		return this.rentCalculatorService.getHousingMaterials();
	}
}
