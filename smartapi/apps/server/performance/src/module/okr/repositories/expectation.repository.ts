import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import { Achievement } from "@/so/entities/performance/okr/achievement.entity";
import { EAchievementStatus } from "@/so/utils/enums/performance/achievement.enum";
import { InjectRepository } from "@nestjs/typeorm";
import {
	DataSource,
	EntityManager,
	FindOptionsWhere,
	In,
	IsNull,
	Repository,
} from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import {
	ExpectationParamsDto,
	ExpectationRequestDto,
} from "../dtos/request/expectation.dto";
import { DetailTask } from "@/so/entities/performance/okr/detail-task.entity";
import {
	EPlanTimeframe,
	TIMEFRAME_RANK,
} from "@/so/utils/enums/performance/plan.enum";
import { getEthiopianRange } from "@/so/utils/date-convertor";
import { DetailTaskParticipant } from "@/so/entities/performance/okr/detail-task-participant.entity";

@Injectable()
export class ExpectationRepository extends TExtraCrudRepository<Expectation> {
	constructor(
		@InjectRepository(Expectation)
		private readonly expectationRepository: Repository<Expectation>,
		private readonly dataSource: DataSource,
	) {
		super(expectationRepository, "planYearId");
	}

	async findAll(
		parentId: string,
		query?: ExpectationParamsDto,
		manager?: EntityManager,
	): Promise<{ count: number; items: Expectation[] }> {
		const repo = manager
			? manager.getRepository(Expectation)
			: this.expectationRepository;
		const {
			positionId,
			parentExpectationId,
			employeePositionId,
			detailTaskId,
		} = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const baseWhere: FindOptionsWhere<Expectation> = {
			detailTask: {
				...(detailTaskId ? { id: detailTaskId } : {}),
				majorTask: {
					goal: {
						planYearId: parentId,
					},
				},
			},
			...(parentExpectationId !== undefined
				? { parentId: parentExpectationId }
				: {}),
			...(positionId
				? {
						createdBy: {
							positionId,
						},
					}
				: {}),
		};

		// Accept either employee_positions.id or positions.id — callers often
		// pass the selected position id from auth context.
		const where: FindOptionsWhere<Expectation>[] = employeePositionId
			? [
					{
						...baseWhere,
						detailTaskParticipant: {
							employeePositionId,
						},
					},
					{
						...baseWhere,
						detailTaskParticipant: {
							employeePosition: {
								positionId: employeePositionId,
							},
						},
					},
				]
			: [baseWhere];

		const [items, count] = await repo.findAndCount({
			where,
			...options,
			relations: {
				detailTask: {
					majorTask: {
						goal: true,
					},
				},
			},
		});

		return {
			count,
			items,
		};
	}

	async loadBranchContext(
		items: Expectation[],
		manager?: EntityManager,
	): Promise<Map<string, Expectation[]>> {
		const context = new Map<string, Expectation[]>();
		if (!items.length) {
			return context;
		}

		const repo = manager
			? manager.getRepository(Expectation)
			: this.expectationRepository;
		const seen = new Set<string>();

		for (const item of items) {
			const key = `${item.detailTaskParticipantId}:${item.detailTaskId}:${item.year}`;
			if (seen.has(key)) {
				continue;
			}
			seen.add(key);

			const branchItems = await repo.find({
				where: {
					detailTaskParticipantId: item.detailTaskParticipantId,
					detailTaskId: item.detailTaskId,
					year: item.year,
				},
			});
			context.set(key, branchItems);
		}

		return context;
	}

	async loadBranchAchievementContext(
		branchContext: Map<string, Expectation[]>,
		manager?: EntityManager,
	): Promise<Map<string, Achievement[]>> {
		const achievementContext = new Map<string, Achievement[]>();
		const expectationIds = new Set<string>();

		for (const expectations of branchContext.values()) {
			for (const expectation of expectations) {
				expectationIds.add(expectation.id);
			}
		}

		if (!expectationIds.size) {
			return achievementContext;
		}

		const repo = manager
			? manager.getRepository<Achievement>(Achievement)
			: this.dataSource.getRepository(Achievement);
		const achievements = await repo.find({
			where: {
				expectationId: In([...expectationIds]),
				status: EAchievementStatus.APPROVED,
			},
		});

		for (const achievement of achievements) {
			if (!achievement.expectationId) {
				continue;
			}
			const items = achievementContext.get(achievement.expectationId) ?? [];
			items.push(achievement);
			achievementContext.set(achievement.expectationId, items);
		}

		return achievementContext;
	}

	validateTimeframeSubset(parent: Expectation, child: ExpectationRequestDto) {
		if (TIMEFRAME_RANK[child.timeframe] <= TIMEFRAME_RANK[parent.timeframe]) {
			throw new BadRequestException(
				"Child timeframe must be more granular than parent timeframe",
			);
		}

		if (parent.year !== child.year) {
			throw new BadRequestException("Child year must match parent year");
		}

		switch (parent.timeframe) {
			case EPlanTimeframe.YEARLY:
				break;

			case EPlanTimeframe.QUARTERLY:
				if (parent.month !== child.month) {
					throw new BadRequestException(
						"Child must fall inside parent quarter",
					);
				}
				break;

			case EPlanTimeframe.MONTHLY:
				if (parent.month !== child.month) {
					throw new BadRequestException("Child must fall inside parent month");
				}
				break;

			case EPlanTimeframe.WEEKLY:
				if (parent.month !== child.month || parent.week !== child.week) {
					throw new BadRequestException("Child must fall inside parent week");
				}
				break;

			case EPlanTimeframe.DAILY:
				if (
					parent.month !== child.month ||
					parent.week !== child.week ||
					parent.day !== child.day
				) {
					throw new BadRequestException("Child must fall inside parent day");
				}
				break;
		}
	}

	async validateChildSum(
		parentId: string,
		newExpectedValue: number,
		parentExpectedValue: number,
	) {
		const { sum } = await this.expectationRepository
			.createQueryBuilder("e")
			.select("COALESCE(SUM(e.expectedValue), 0)", "sum")
			.where("e.parent_id = :parentId", { parentId })
			.getRawOne();

		const total = Number(sum) + Number(newExpectedValue);

		if (total > Number(parentExpectedValue)) {
			throw new BadRequestException(
				"Sum of child expected values exceeds parent expected value",
			);
		}
	}

	private async validateRootExpectationStructure(
		itemData: ExpectationRequestDto,
		detailTaskParticipantId: string,
	) {
		if (itemData.parentId) {
			return;
		}

		const existingRoots = await this.expectationRepository.find({
			where: {
				detailTaskId: itemData.detailTaskId,
				detailTaskParticipantId,
				year: itemData.year,
				parentId: IsNull(),
			},
		});

		if (!existingRoots.length) {
			return;
		}

		const hasYearlyRoot = existingRoots.some(
			(root) => root.timeframe === EPlanTimeframe.YEARLY,
		);

		if (itemData.timeframe === EPlanTimeframe.YEARLY) {
			throw new BadRequestException(
				"Root expectations already exist for this participant; nest new expectations under the existing root",
			);
		}

		if (hasYearlyRoot) {
			throw new BadRequestException(
				"Expectations must be nested under the yearly root when a yearly expectation exists",
			);
		}

		const incompatibleRoot = existingRoots.find(
			(root) => root.timeframe !== itemData.timeframe,
		);
		if (incompatibleRoot) {
			throw new BadRequestException(
				"Root expectations for a participant must share the same timeframe; nest under the existing root instead",
			);
		}
	}

	async create(itemData: ExpectationRequestDto, manager?: EntityManager) {
		const detailTask = await this.dataSource
			.getRepository(DetailTask)
			.findOne({ where: { id: itemData.detailTaskId } });

		if (!detailTask) {
			throw new BadRequestException("Detail task not found");
		}

		if (itemData.parentId) {
			const parent = await this.expectationRepository.findOne({
				where: { id: itemData.parentId },
			});

			if (!parent) {
				throw new BadRequestException("Parent expectation not found");
			}

			const total = await this.expectationRepository.sum("expectedValue", {
				parentId: parent.id,
			});

			if (total + itemData.expectedValue > parent.expectedValue) {
				throw new BadRequestException(
					"Sum of child expected values exceeds parent expected value",
				);
			}

			this.validateTimeframeSubset(parent, itemData);

			await this.validateChildSum(
				parent.id,
				itemData.expectedValue,
				parent.expectedValue,
			);
		}

		const detailTaskParticipant = await this.dataSource
			.getRepository(DetailTaskParticipant)
			.findOne({
				where: {
					detailTaskId: itemData.detailTaskId,
					employeePositionId: itemData.employeePositionId,
				},
			});

		if (!detailTaskParticipant) {
			throw new BadRequestException("Detail task participant not found");
		}

		await this.validateRootExpectationStructure(
			itemData,
			detailTaskParticipant.id,
		);

		const whereClause: FindOptionsWhere<Expectation> = {
			detailTaskId: itemData.detailTaskId,
			detailTaskParticipantId: detailTaskParticipant.id,
			timeframe: itemData.timeframe,
			year: itemData.year,
		};

		let date;

		if (
			itemData.timeframe === EPlanTimeframe.MONTHLY ||
			itemData.timeframe === EPlanTimeframe.QUARTERLY
		) {
			whereClause.month = itemData.month;
			date = await getEthiopianRange(itemData.timeframe, {
				ethYear: itemData.year,
				ethMonth: itemData.month,
			});
		} else if (itemData.timeframe === EPlanTimeframe.WEEKLY) {
			whereClause.month = itemData.month;
			whereClause.week = itemData.week;
			date = await getEthiopianRange(itemData.timeframe, {
				ethYear: itemData.year,
				ethMonth: itemData.month,
				ethWeek: itemData.week,
			});
		} else if (itemData.timeframe === EPlanTimeframe.DAILY) {
			whereClause.month = itemData.month;
			whereClause.week = itemData.week;
			whereClause.day = itemData.day;
			date = await getEthiopianRange(itemData.timeframe, {
				ethYear: itemData.year,
				ethMonth: itemData.month,
				ethDay: itemData.day,
			});
		} else if (itemData.timeframe === EPlanTimeframe.YEARLY) {
			date = await getEthiopianRange(itemData.timeframe, {
				ethYear: itemData.year,
			});
		}

		const existingExpectation = await this.expectationRepository.findOne({
			where: whereClause,
		});

		if (existingExpectation) {
			throw new BadRequestException(
				"Expectation already exists for this time period",
			);
		}
		const repo = manager
			? manager.getRepository<Expectation>(Expectation)
			: this.expectationRepository;
		const items = repo.create({
			...itemData,
			startDate: date.gregorian.start,
			endDate: date.gregorian.end,
			amharicStartDate: date.ethiopian.start,
			amharicEndDate: date.ethiopian.end,
			currentValue: 0,
			detailTaskParticipantId: detailTaskParticipant.id,
		});
		await repo.insert(items);
		return items;
	}
}
