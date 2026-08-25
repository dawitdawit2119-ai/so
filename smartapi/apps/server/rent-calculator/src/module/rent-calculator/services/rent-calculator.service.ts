import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
	PropertyRecord,
	PropertyType,
} from "@/so/entities/rent-calculator/property-record.entity";
import {
	AreaRow,
	AreaType,
} from "@/so/entities/rent-calculator/area-row.entity";
import { HousingStructureScore } from "@/so/entities/rent-calculator/housing-structure-score.entity";
import { LocationGrade } from "@/so/entities/rent-calculator/location-grade.entity";
import { CalculateCommercialRentDto } from "../dtos/calculate-commercial-rent.dto";
import { CalculateResidentialRentDto } from "../dtos/calculate-residential-rent.dto";
import { SaveRecordDto } from "../dtos/save-record.dto";
import { RentCalculatorQueryDto } from "../dtos/rent-calculator-query.dto";
import { LocationGradeDto } from "../dtos/location-grade.dto";
import housingMaterials from "../../../data/housing-materials.json";

const ETB_RATE = 57;
const BASE_RATE_PER_SQM = 50;

export interface CommercialRentResult {
	area: number;
	c1: number;
	c2: number;
	c3: number;
	totalC: number;
	effectiveArea: number;
	monthlyRentUSD: number;
	monthlyRentETB: number;
}

export interface ResidentialRentResult {
	rea: number;
	adjustedREA: number;
	c1: number;
	c2: number;
	floorFactor: number;
	monthlyRentUSD: number;
	monthlyRentETB: number;
}

export interface HousingGradeResult {
	totalScore: number;
	grade: 1 | 2 | 3 | 4;
	c2: number;
}

export interface RentStats {
	totalRecords: number;
	commercialCount: number;
	residentialCount: number;
	avgMonthlyRentUSD: number;
	avgMonthlyRentETB: number;
	topSubCities: { subCity: string; count: number }[];
	recentRecords: PropertyRecord[];
}

@Injectable()
export class RentCalculatorService {
	constructor(
		@InjectRepository(PropertyRecord)
		private readonly propertyRecordRepo: Repository<PropertyRecord>,
		@InjectRepository(AreaRow)
		private readonly areaRowRepo: Repository<AreaRow>,
		@InjectRepository(HousingStructureScore)
		private readonly housingScoreRepo: Repository<HousingStructureScore>,
		@InjectRepository(LocationGrade)
		private readonly locationGradeRepo: Repository<LocationGrade>,
	) {}

	// ─── Pure Calculation Methods ──────────────────────────────────────────────

	getFloorFactor(floorNumber: number): number {
		if (floorNumber < 0) return 0.11;
		const factors: Record<number, number> = {
			0: 0.0,
			1: 0.1,
			2: 0.11,
			3: 0.12,
			4: 0.13,
			5: 0.14,
			6: 0.15,
			7: 0.16,
			8: 0.17,
			9: 0.18,
			10: 0.22,
			11: 0.24,
		};
		return floorNumber >= 12 ? 0.25 : (factors[floorNumber] ?? 0.18);
	}

	calculateAreaMultiplier(areaType: AreaType, heightMeters?: number): number {
		switch (areaType) {
			case AreaType.LIVING_AREA:
			case AreaType.ROOM:
			case AreaType.BATHROOM:
				return 1.0;
			case AreaType.SHED:
			case AreaType.CORRIDOR:
			case AreaType.VERANDA:
				return 0.333;
			case AreaType.OTHER_ROOM:
				return 0.667;
			case AreaType.GARAGE:
				return 0.1;
			case AreaType.MEZZANINE:
				if (heightMeters == null) return 0;
				if (heightMeters >= 2.0) return 1.0;
				if (heightMeters >= 1.6) return 0.667;
				return 0;
			case AreaType.BASEMENT_AREA:
				if (heightMeters == null) return 0;
				if (heightMeters >= 1.8) return 1.0;
				if (heightMeters >= 1.6) return 0.333;
				return 0;
			case AreaType.STORE:
				if (heightMeters == null) return 0;
				if (heightMeters >= 1.0 && heightMeters <= 5.0) return 1.0;
				if (heightMeters > 5.0) return 0.333;
				return 0;
			default:
				return 1.0;
		}
	}

	calculateHousingGrade(
		categoryScores: { weight: number; avgCoefficient: number }[],
	): HousingGradeResult {
		const totalScore = categoryScores.reduce(
			(sum, cat) => sum + cat.weight * cat.avgCoefficient,
			0,
		);
		if (totalScore >= 81) return { totalScore, grade: 1, c2: 0.0 };
		if (totalScore >= 61) return { totalScore, grade: 2, c2: 0.1 };
		if (totalScore >= 40) return { totalScore, grade: 3, c2: 0.2 };
		return { totalScore, grade: 4, c2: 0.3 };
	}

	calculateCommercialRent(
		dto: CalculateCommercialRentDto,
	): CommercialRentResult {
		const { area, c1, c2, floorNumber } = dto;
		const c3 = this.getFloorFactor(floorNumber);
		const totalC = c1 + c2 + c3;

		let effectiveArea: number;
		if (area <= 30) effectiveArea = area;
		else if (area <= 60) effectiveArea = 0.85 * area + 4.5;
		else if (area <= 90) effectiveArea = 0.7 * area + 13.5;
		else if (area <= 120) effectiveArea = 0.55 * area + 27;
		else if (area <= 150) effectiveArea = 0.4 * area + 45;
		else effectiveArea = 0.25 * area + 67.5;

		const monthlyRentUSD =
			Math.round(BASE_RATE_PER_SQM * effectiveArea * (1 - totalC) * 100) / 100;
		const monthlyRentETB = Math.round(monthlyRentUSD * ETB_RATE * 100) / 100;
		return {
			area,
			c1,
			c2,
			c3,
			totalC,
			effectiveArea,
			monthlyRentUSD,
			monthlyRentETB,
		};
	}

	calculateResidentialRent(
		dto: CalculateResidentialRentDto,
	): ResidentialRentResult {
		const { c1, c2, floorNumber, areaRows } = dto;
		const floorFactor = this.getFloorFactor(floorNumber);
		const rea = areaRows.reduce((sum, row) => {
			const multiplier = this.calculateAreaMultiplier(
				row.areaType as AreaType,
				row.heightMeters,
			);
			return sum + row.lengthMeters * row.sideMeters * multiplier;
		}, 0);
		const adjustedREA = rea * (1 - c2) * (1 - c1) * (1 - floorFactor);
		const monthlyRentUSD =
			Math.round(adjustedREA * BASE_RATE_PER_SQM * 100) / 100;
		const monthlyRentETB = Math.round(monthlyRentUSD * ETB_RATE * 100) / 100;
		return {
			rea,
			adjustedREA,
			c1,
			c2,
			floorFactor,
			monthlyRentUSD,
			monthlyRentETB,
		};
	}

	// ─── Location Grade Lookup (DB first, fallback to hardcoded) ─────────────

	async lookupLocationGrade(
		subCity: string,
		wereda?: string,
		kebele?: string,
	): Promise<{ grade: number | null; c1: number; found: boolean }> {
		// Try DB first (most specific match → least specific)
		const qb = this.locationGradeRepo
			.createQueryBuilder("lg")
			.where("LOWER(lg.subCity) = LOWER(:subCity)", { subCity });

		if (kebele) {
			const exact = await qb
				.andWhere("LOWER(lg.wereda) = LOWER(:wereda)", { wereda })
				.andWhere("LOWER(lg.kebele) = LOWER(:kebele)", { kebele })
				.getOne();
			if (exact)
				return { grade: exact.grade, c1: Number(exact.c1), found: true };
		}
		if (wereda) {
			const weredaMatch = await this.locationGradeRepo
				.createQueryBuilder("lg")
				.where("LOWER(lg.subCity) = LOWER(:subCity)", { subCity })
				.andWhere("LOWER(lg.wereda) = LOWER(:wereda)", { wereda })
				.andWhere("lg.kebele IS NULL")
				.getOne();
			if (weredaMatch)
				return {
					grade: weredaMatch.grade,
					c1: Number(weredaMatch.c1),
					found: true,
				};
		}
		const subCityMatch = await this.locationGradeRepo
			.createQueryBuilder("lg")
			.where("LOWER(lg.subCity) = LOWER(:subCity)", { subCity })
			.andWhere("lg.wereda IS NULL AND lg.kebele IS NULL")
			.getOne();
		if (subCityMatch)
			return {
				grade: subCityMatch.grade,
				c1: Number(subCityMatch.c1),
				found: true,
			};

		// Fallback hardcoded defaults
		const normalized = subCity.trim();
		const defaults: Record<string, { grade: number; c1: number }> = {
			Bole: { grade: 1, c1: 0.0 },
			Yeka: { grade: 1, c1: 0.0 },
			Kirkos: { grade: 1, c1: 0.0 },
			Lideta: { grade: 1, c1: 0.0 },
			"Nifas Silk-Lafto": { grade: 2, c1: 0.1 },
			"Kolfe Keranio": { grade: 2, c1: 0.1 },
			Gulele: { grade: 2, c1: 0.1 },
			"Akaky Kaliti": { grade: 3, c1: 0.2 },
			"Lemi-Kura": { grade: 3, c1: 0.2 },
			"Addis Ketema": { grade: 4, c1: 0.3 },
		};
		if (defaults[normalized]) return { ...defaults[normalized], found: true };
		return { grade: null, c1: 0.0, found: false };
	}

	getHousingMaterials() {
		return housingMaterials.categories;
	}

	// ─── Stats ─────────────────────────────────────────────────────────────────

	async getStats(): Promise<RentStats> {
		const [totalRecords, commercialCount, residentialCount] = await Promise.all(
			[
				this.propertyRecordRepo.count(),
				this.propertyRecordRepo.count({
					where: { propertyType: PropertyType.COMMERCIAL },
				}),
				this.propertyRecordRepo.count({
					where: { propertyType: PropertyType.RESIDENTIAL },
				}),
			],
		);

		const avgResult = await this.propertyRecordRepo
			.createQueryBuilder("r")
			.select("AVG(CAST(r.monthlyRentUSD AS FLOAT))", "avgUSD")
			.select("AVG(CAST(r.monthlyRentETB AS FLOAT))", "avgETB")
			.getRawOne<{ avgUSD: string; avgETB: string }>();

		const topSubCitiesRaw = await this.propertyRecordRepo
			.createQueryBuilder("r")
			.select("r.subCity", "subCity")
			.addSelect("COUNT(*)", "count")
			.groupBy("r.subCity")
			.orderBy("count", "DESC")
			.limit(5)
			.getRawMany<{ subCity: string; count: string }>();

		const recentRecords = await this.propertyRecordRepo.find({
			order: { createdAt: "DESC" },
			take: 5,
		});

		return {
			totalRecords,
			commercialCount,
			residentialCount,
			avgMonthlyRentUSD: Math.round(Number(avgResult?.avgUSD ?? 0) * 100) / 100,
			avgMonthlyRentETB: Math.round(Number(avgResult?.avgETB ?? 0) * 100) / 100,
			topSubCities: topSubCitiesRaw.map((r) => ({
				subCity: r.subCity,
				count: Number(r.count),
			})),
			recentRecords,
		};
	}

	// ─── Property Record CRUD ─────────────────────────────────────────────────

	async saveRecord(
		dto: SaveRecordDto,
		userId?: string,
	): Promise<PropertyRecord> {
		const record = this.propertyRecordRepo.create({
			...dto,
			calculatedBy: userId,
			calculatedAt: new Date(),
		});
		return this.propertyRecordRepo.save(record);
	}

	async updateRecord(
		id: string,
		dto: Partial<SaveRecordDto>,
	): Promise<PropertyRecord> {
		const record = await this.findOne(id);
		const updated = this.propertyRecordRepo.merge(
			record,
			dto as Partial<PropertyRecord>,
		);
		return this.propertyRecordRepo.save(updated);
	}

	async deleteRecord(id: string): Promise<void> {
		const record = await this.findOne(id);
		await this.propertyRecordRepo.remove(record);
	}

	async findAll(
		query: RentCalculatorQueryDto,
	): Promise<{ count: number; items: PropertyRecord[] }> {
		const { skip = 0, take = 20, subCity, propertyType } = query;
		const qb = this.propertyRecordRepo
			.createQueryBuilder("record")
			.leftJoinAndSelect("record.areaRows", "areaRows")
			.leftJoinAndSelect("record.housingScores", "housingScores")
			.orderBy("record.createdAt", "DESC")
			.skip(skip)
			.take(take);
		if (subCity)
			qb.andWhere("record.subCity ILIKE :subCity", { subCity: `%${subCity}%` });
		if (propertyType)
			qb.andWhere("record.propertyType = :propertyType", { propertyType });
		const [items, count] = await qb.getManyAndCount();
		return { count, items };
	}

	async findOne(id: string): Promise<PropertyRecord> {
		const record = await this.propertyRecordRepo.findOne({
			where: { id },
			relations: ["areaRows", "housingScores"],
		});
		if (!record) throw new NotFoundException(`Record ${id} not found`);
		return record;
	}

	// ─── Location Grade CRUD ─────────────────────────────────────────────────

	async getLocationGrades(): Promise<LocationGrade[]> {
		return this.locationGradeRepo.find({
			order: { grade: "ASC", subCity: "ASC" },
		});
	}

	async createLocationGrade(dto: LocationGradeDto): Promise<LocationGrade> {
		const lg = this.locationGradeRepo.create(dto);
		return this.locationGradeRepo.save(lg);
	}

	async updateLocationGrade(
		id: string,
		dto: Partial<LocationGradeDto>,
	): Promise<LocationGrade> {
		const lg = await this.locationGradeRepo.findOne({ where: { id } });
		if (!lg) throw new NotFoundException(`Location grade ${id} not found`);
		const updated = this.locationGradeRepo.merge(
			lg,
			dto as Partial<LocationGrade>,
		);
		return this.locationGradeRepo.save(updated);
	}

	async deleteLocationGrade(id: string): Promise<void> {
		const lg = await this.locationGradeRepo.findOne({ where: { id } });
		if (!lg) throw new NotFoundException(`Location grade ${id} not found`);
		await this.locationGradeRepo.remove(lg);
	}
}
