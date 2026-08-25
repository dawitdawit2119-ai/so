import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RentCalculatorService } from "./services/rent-calculator.service";
import { PropertyRecord } from "@/so/entities/rent-calculator/property-record.entity";
import {
	AreaRow,
	AreaType,
} from "@/so/entities/rent-calculator/area-row.entity";
import { HousingStructureScore } from "@/so/entities/rent-calculator/housing-structure-score.entity";

const mockRepo = () => ({
	create: jest.fn(),
	save: jest.fn(),
	findOne: jest.fn(),
	createQueryBuilder: jest.fn(),
});

describe("RentCalculatorService — Calculation Engine", () => {
	let service: RentCalculatorService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				RentCalculatorService,
				{ provide: getRepositoryToken(PropertyRecord), useFactory: mockRepo },
				{ provide: getRepositoryToken(AreaRow), useFactory: mockRepo },
				{
					provide: getRepositoryToken(HousingStructureScore),
					useFactory: mockRepo,
				},
			],
		}).compile();

		service = module.get<RentCalculatorService>(RentCalculatorService);
	});

	// ── Commercial Rent Tests ─────────────────────────────────────────────────

	describe("calculateCommercialRent", () => {
		/**
		 * Test 1: area=182.96m², Grade1 loc(c1=0), Grade2 house(c2=0.1), Floor 7(c3=0.16)
		 * C = 0 + 0.1 + 0.16 = 0.26
		 * effectiveArea = 0.25×182.96 + 67.5 = 113.24
		 * MR = 50 × 113.24 × 0.74 = 4189.88
		 */
		it("Test 1: commercial area>150, Grade1 loc, Grade2 house, Floor 7 → $4189.88/mo", () => {
			const result = service.calculateCommercialRent({
				area: 182.96,
				c1: 0,
				c2: 0.1,
				floorNumber: 7,
			});
			expect(result.monthlyRentUSD).toBeCloseTo(4189.88, 1);
			expect(result.c3).toBe(0.16);
		});

		/**
		 * Test 2: area=119.48m², Grade1 loc(c1=0), Grade1 house(c2=0.0), Floor 6(c3=0.15)
		 * C = 0.15
		 * effectiveArea = 0.55×119.48 + 27 = 92.714
		 * MR = 50 × 92.714 × 0.85 = 3940.35
		 */
		it("Test 2: commercial 90<area≤120, Grade1 loc, Grade1 house, Floor 6 → computed via formula", () => {
			const result = service.calculateCommercialRent({
				area: 119.48,
				c1: 0,
				c2: 0,
				floorNumber: 6,
			});
			expect(result.c3).toBe(0.15);
			expect(result.monthlyRentUSD).toBeCloseTo(3940.35, 0);
		});

		/**
		 * Test 3: area=27.15m², Grade1 loc(c1=0), Grade3 house(c2=0.2), Floor 0(c3=0.0)
		 * C = 0.2
		 * effectiveArea = 27.15 (≤30)
		 * MR = 27.15 × 50 × 0.8 = 1086.0
		 */
		it("Test 3: commercial area≤30, Grade1 loc, Grade3 house, Ground floor → computed via formula", () => {
			const result = service.calculateCommercialRent({
				area: 27.15,
				c1: 0,
				c2: 0.2,
				floorNumber: 0,
			});
			expect(result.c3).toBe(0.0);
			expect(result.monthlyRentUSD).toBeCloseTo(1086.0, 0);
		});
	});

	// ── Housing Grade Tests ───────────────────────────────────────────────────

	describe("calculateHousingGrade", () => {
		/**
		 * Test 4: Stone+CementPlaster+Ceramic+CIS+Chipwood+Ceramic+Metal
		 * Using housing-materials.json coefficients:
		 * Cat1 Stone(0.9)×25 + Cat2 CementPlaster(0.95)×15 + Cat3 Ceramic(0.9)×15
		 * + Cat4 CIS(0.65)×20 + Cat5 Chipwood(0.65)×10 + Cat6 Ceramic(0.9)×10
		 * + Cat7 Metal/Steel(0.8)×5 = 82.75 → Grade 1
		 */
		it("Test 4: typical Grade 1 materials → score>81 → Grade 1, c2=0", () => {
			const categoryScores = [
				{ weight: 25, avgCoefficient: 0.9 }, // Stone
				{ weight: 15, avgCoefficient: 0.95 }, // CementPlaster
				{ weight: 15, avgCoefficient: 0.9 }, // Ceramic
				{ weight: 20, avgCoefficient: 0.65 }, // CIS
				{ weight: 10, avgCoefficient: 0.65 }, // Chipwood
				{ weight: 10, avgCoefficient: 0.9 }, // Ceramic (floor)
				{ weight: 5, avgCoefficient: 0.8 }, // Metal
			];
			const result = service.calculateHousingGrade(categoryScores);
			expect(result.totalScore).toBeGreaterThanOrEqual(81);
			expect(result.grade).toBe(1);
			expect(result.c2).toBe(0.0);
		});

		it("Grade 2: score 61–80 → c2=0.1", () => {
			const categoryScores = [
				{ weight: 25, avgCoefficient: 0.6 },
				{ weight: 15, avgCoefficient: 0.7 },
				{ weight: 15, avgCoefficient: 0.6 },
				{ weight: 20, avgCoefficient: 0.5 },
				{ weight: 10, avgCoefficient: 0.6 },
				{ weight: 10, avgCoefficient: 0.7 },
				{ weight: 5, avgCoefficient: 0.6 },
			];
			const result = service.calculateHousingGrade(categoryScores);
			expect(result.grade).toBe(2);
			expect(result.c2).toBe(0.1);
		});

		it("Grade 3: score 40–60 → c2=0.2", () => {
			const categoryScores = [
				{ weight: 25, avgCoefficient: 0.3 },
				{ weight: 15, avgCoefficient: 0.4 },
				{ weight: 15, avgCoefficient: 0.3 },
				{ weight: 20, avgCoefficient: 0.4 },
				{ weight: 10, avgCoefficient: 0.5 },
				{ weight: 10, avgCoefficient: 0.4 },
				{ weight: 5, avgCoefficient: 0.5 },
			];
			const result = service.calculateHousingGrade(categoryScores);
			expect(result.grade).toBe(3);
			expect(result.c2).toBe(0.2);
		});
	});

	// ── Area Multiplier Tests ─────────────────────────────────────────────────

	describe("calculateAreaMultiplier", () => {
		// Test 5: Mezzanine height=1.7m → multiplier=0.667
		it("Test 5: Mezzanine h=1.7m → multiplier=0.667", () => {
			const result = service.calculateAreaMultiplier(AreaType.MEZZANINE, 1.7);
			expect(result).toBe(0.667);
		});

		// Test 6: Basement height=1.5m → multiplier=0.0
		it("Test 6: Basement h=1.5m → multiplier=0.0", () => {
			const result = service.calculateAreaMultiplier(
				AreaType.BASEMENT_AREA,
				1.5,
			);
			expect(result).toBe(0);
		});

		// Test 7: Store height=6.0m → multiplier=0.333
		it("Test 7: Store h=6.0m → multiplier=0.333", () => {
			const result = service.calculateAreaMultiplier(AreaType.STORE, 6.0);
			expect(result).toBe(0.333);
		});

		it("Living Area → multiplier=1.0", () => {
			expect(service.calculateAreaMultiplier(AreaType.LIVING_AREA)).toBe(1.0);
		});

		it("Shed → multiplier=0.333", () => {
			expect(service.calculateAreaMultiplier(AreaType.SHED)).toBe(0.333);
		});

		it("Garage → multiplier=0.1", () => {
			expect(service.calculateAreaMultiplier(AreaType.GARAGE)).toBe(0.1);
		});

		it("Mezzanine h=2.0m (boundary) → multiplier=1.0", () => {
			expect(service.calculateAreaMultiplier(AreaType.MEZZANINE, 2.0)).toBe(
				1.0,
			);
		});

		it("Basement h=1.7m → multiplier=0.333", () => {
			expect(service.calculateAreaMultiplier(AreaType.BASEMENT_AREA, 1.7)).toBe(
				0.333,
			);
		});

		it("Store h=3.0m (within 1-5m range) → multiplier=1.0", () => {
			expect(service.calculateAreaMultiplier(AreaType.STORE, 3.0)).toBe(1.0);
		});
	});

	// ── Floor Factor Tests ────────────────────────────────────────────────────

	describe("getFloorFactor", () => {
		it("Basement (floor -1) → 0.11", () =>
			expect(service.getFloorFactor(-1)).toBe(0.11));
		it("Ground floor (0) → 0.0", () =>
			expect(service.getFloorFactor(0)).toBe(0.0));
		it("Floor 1 → 0.10", () => expect(service.getFloorFactor(1)).toBe(0.1));
		it("Floor 6 → 0.15", () => expect(service.getFloorFactor(6)).toBe(0.15));
		it("Floor 7 → 0.16", () => expect(service.getFloorFactor(7)).toBe(0.16));
		it("Floor 10 → 0.22", () => expect(service.getFloorFactor(10)).toBe(0.22));
		it("Floor 11 → 0.24", () => expect(service.getFloorFactor(11)).toBe(0.24));
		it("Floor 12 → 0.25", () => expect(service.getFloorFactor(12)).toBe(0.25));
		it("Floor 15 → 0.25", () => expect(service.getFloorFactor(15)).toBe(0.25));
	});
});
