import { Goal } from "@/so/entities/performance/okr/goal.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, EntityManager, DataSource } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import {
	BadRequestException,
	Injectable,
	InternalServerErrorException,
} from "@nestjs/common";
import { GoalParamsDto } from "../dtos/request/goal.dto";
import { generatePDF } from "@bkrajendra/nestjs-pdf-lib";
import { existsSync } from "fs";
import { join } from "path";
import { MajorTask } from "@/so/entities/performance/okr/major-task.entity";
import { PlanYear } from "@/so/entities/performance/plan/plan-year.entity";
import { PlanYearReport } from "@/so/entities/performance/okr/plan-year-report.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EBase64Type, EMinioBucket } from "@/so/modules/minio/minio.type";
import { LocalizedDetailTaskMeasuredBy } from "@/so/utils/enums/performance/detail-task.enum";
import { buildPuppeteerLaunchOptions } from "../utils/puppeteer-options.util";
import { normalizeOrderDirection } from "../utils/order-by.util";

const GOAL_SORT_FIELDS = new Set([
	"id",
	"name",
	"description",
	"planYearId",
	"positionId",
	"weight",
	"currentWeight",
	"createdAt",
	"updatedAt",
]);

@Injectable()
export class GoalRepository extends TExtraCrudRepository<Goal> {
	constructor(
		@InjectRepository(Goal)
		private readonly goalRepository: Repository<Goal>,
		@InjectRepository(MajorTask)
		private readonly majorTaskRepository: Repository<MajorTask>,
		private readonly dataSource: DataSource,
		private readonly fileInfoService: FileUploadService,
	) {
		super(goalRepository, "planYearId");
	}

	async findAll(
		parentId: string,
		query?: GoalParamsDto,
		manager?: EntityManager,
	): Promise<{ count: number; items: Goal[] }> {
		const repo = manager ? manager.getRepository(Goal) : this.goalRepository;
		const {
			positionId = undefined,
			teamPositionId = undefined,
			search = undefined,
		} = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const qb = repo
			.createQueryBuilder("goal")
			.leftJoinAndSelect("goal.position", "position")
			.leftJoinAndSelect("goal.goalParticipants", "goalParticipant")
			.leftJoinAndSelect("goalParticipant.position", "goalParticipantPosition")
			.leftJoinAndSelect("goal.majorTasks", "majorTask")
			.leftJoinAndSelect(
				"majorTask.majorTaskParticipants",
				"majorTaskParticipant",
			)
			.leftJoinAndSelect(
				"majorTaskParticipant.position",
				"majorTaskParticipantPosition",
			)
			.where("goal.planYearId = :parentId", { parentId })
			.distinct(true);

		if (positionId) {
			qb.andWhere("goal.positionId = :positionId", { positionId });
		}
		if (teamPositionId) {
			qb.leftJoin("goal.goalParticipants", "teamGoalParticipant")
				.leftJoin("goal.majorTasks", "teamMajorTask")
				.leftJoin(
					"teamMajorTask.majorTaskParticipants",
					"teamMajorTaskParticipant",
				);
			qb.andWhere(
				"(teamGoalParticipant.positionId = :teamPositionId OR teamMajorTaskParticipant.positionId = :teamPositionId)",
				{ teamPositionId },
			);
		}
		if (search?.trim()) {
			qb.andWhere(
				"(goal.name->>'en' ILIKE :search OR goal.name->>'am' ILIKE :search)",
				{ search: `%${search.trim()}%` },
			);
		}
		if (options.order) {
			for (const [field, direction] of Object.entries(options.order)) {
				if (!GOAL_SORT_FIELDS.has(field)) {
					throw new BadRequestException(
						`Unsupported goal sort field: ${field}`,
					);
				}
				qb.addOrderBy(`goal.${field}`, normalizeOrderDirection(direction));
			}
		} else {
			qb.addOrderBy("goal.createdAt", "DESC");
		}
		if (options.skip !== undefined) qb.skip(options.skip);
		if (options.take !== undefined) qb.take(options.take);

		const [items, count] = await qb.getManyAndCount();

		return {
			count,
			items,
		};
	}

	async create(itemData: Goal, manager?: EntityManager) {
		const totalWeight = await this.goalRepository.sum("weight", {
			positionId: itemData.positionId,
			planYearId: itemData.planYearId,
		});

		if (totalWeight + itemData.weight > 100) {
			throw new BadRequestException("Total weight cannot exceed 100");
		}

		const repo = manager ? manager.getRepository(Goal) : this.goalRepository;
		const items = repo.create(itemData);
		await repo.insert(items);
		return items;
	}

	async printMyPlan(planYearId: string, employeePositionId: string) {
		const existingPlanYearReport = await this.dataSource
			.getRepository(PlanYearReport)
			.findOne({
				where: {
					planYearId,
					employeePositionId,
				},
			});
		if (existingPlanYearReport) {
			return this.fileInfoService.getDownloadPresigned(
				existingPlanYearReport.fileInfo,
			);
		}
		const employeePosition = await this.dataSource
			.getRepository(EmployeePosition)
			.findOne({
				where: {
					id: employeePositionId,
					employee: {
						signatures: {
							isCurrent: true,
						},
					},
				},
				relations: {
					employee: {
						signatures: true,
					},
				},
			});
		if (!employeePosition) {
			throw new BadRequestException("User does not have an active signature");
		}
		const planYear = await this.dataSource.getRepository(PlanYear).findOne({
			where: {
				id: planYearId,
			},
		});
		if (!planYear) {
			throw new BadRequestException("Plan year not found");
		}
		const data = await this.majorTaskRepository.find({
			where: {
				goal: {
					planYearId,
				},
				detailTasks: {
					detailTaskParticipants: {
						employeePositionId,
					},
				},
			},
			relations: {
				detailTasks: {
					expectations: true,
				},
			},
		});
		const signatureBase64s = employeePosition.employee.signatures
			? await this.fileInfoService.getBulkBase64(
					[employeePosition.employee.signatures[0].fileInfo],
					EBase64Type.PNG,
				)
			: [];
		const totalMajorTasks = data.reduce(
			(acc, mt) => acc + mt.weightFromPlanYear,
			0,
		);
		const totalWeightDetailTasks = data.reduce(
			(acc, mt) =>
				acc +
				mt.detailTasks.reduce((acc, dt) => acc + dt.weightFromPlanYear, 0),
			0,
		);
		const majorTasks = data.map((mt) => ({
			...mt,
			detailTasks: mt.detailTasks.map((dt) => {
				const months: Record<number, number> = {};

				dt.expectations?.forEach((exp) => {
					if (exp.month) {
						months[exp.month] = exp.expectedValue;
					}
				});

				return {
					...dt,
					months,
				};
			}),
		}));

		const options = {
			format: "A4",
			landscape: true,
			displayHeaderFooter: true,
			margin: {
				top: 70,
				left: 20,
				right: 20,
			},
			headerTemplate: `<h1 style="width: 100%; text-align: center;font-size: 22px;color: #2c3e50;border-bottom: 2px solid #3498db;">የኢንፎርሜሽና ኮምኒኬሽን ቴክኖሎጂ ስራ አስፈፃሚ የ${planYear.year} አመታዊ የአመራር  ዕቅድ</h1>`,
			footerTemplate: `<div style="width: 100%; margin: 0 20px;">
								<div style="display: flex; justify-content: space-between;">
									<div style="width: 45%;">
										<p style="font-size:12px;"><strong>የፈፃሚው አመራር ስም :</strong> ${employeePosition.employee.name.am}</p>
										<img style="height: 50px;" src="${signatureBase64s.length > 0 ? signatureBase64s[0] : ""}" alt="">
										<p style="text-align: left; font-size:12px;"><strong>ቀን ፡- </strong>${planYear.amharicCreatedAt}</p>
									</div>
								</div>
								<div style="font-size: 10px; text-align:right">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>
							</div>`,
		};

		const filePath = join(
			__dirname,
			"..",
			"templates",
			"weekly-plan",
			"html.hbs",
		);

		if (!existsSync(filePath)) {
			throw new InternalServerErrorException(
				`Plan PDF template not found at ${filePath}`,
			);
		}

		const planYearReport = this.dataSource
			.getRepository(PlanYearReport)
			.create({
				planYearId: planYearId,
				positionId: employeePosition.positionId,
				employeePositionId: employeePositionId,
			});

		const pdfResult = await generatePDF(
			filePath,
			options,
			{
				title: `የኢንፎርሜሽና ኮምኒኬሽን ቴክኖሎጂ ስራ አስፈፃሚ የ${planYear.year} አመታዊ የአመራር  ዕቅድ`,
				majorTasks,
				totalMajorTasks: totalMajorTasks.toFixed(2),
				totalWeightDetailTasks: totalWeightDetailTasks.toFixed(2),
				locale: "am",
				LocalizedDetailTaskMeasuredBy,
			},
			buildPuppeteerLaunchOptions(),
		);

		if (pdfResult instanceof Error) {
			throw new InternalServerErrorException(
				`Failed to generate plan PDF: ${pdfResult.message}`,
			);
		}

		const buffer = Buffer.isBuffer(pdfResult)
			? pdfResult
			: Buffer.from(pdfResult);
		const fileInfo = await this.fileInfoService.uploadBuffer(
			`${process.env.MINIO_BUCKET}`,
			`${EMinioBucket.OKR_PLANNING}`,
			buffer,
			planYearReport.id,
			{
				contentType: EBase64Type.PDF,
			},
		);
		planYearReport.fileInfo = fileInfo;
		await this.dataSource.getRepository(PlanYearReport).save(planYearReport);
		return this.fileInfoService.getDownloadPresigned(fileInfo);
	}

	async findOne(id: string, manager?: EntityManager) {
		const repo = manager ? manager.getRepository(Goal) : this.goalRepository;
		const result: Goal & { totalMajorWeight?: number } = await repo.findOne({
			where: {
				id,
			},
			relations: {
				position: true,
			},
		});
		const totalMajorWeight = await this.majorTaskRepository.sum("weight", {
			goalId: id,
		});
		result.totalMajorWeight = totalMajorWeight;
		return result;
	}
}
