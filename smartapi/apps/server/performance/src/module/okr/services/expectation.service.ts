import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import {
	ExpectationParamsDto,
	ExpectationRequestDto,
} from "../dtos/request/expectation.dto";
import { ExpectationRepository } from "../repositories/expectation.repository";
import {
	assertExpectationPermission,
	canViewExpectationTimeframe,
} from "../utils/expectation-permission.util";
import { assertExpectationOverachievementRemarkUpdate } from "../utils/achievement-validation.util";
import { toExpectationResponseDto } from "../dtos/mappers/expectation-response.mapper";
import { getBranchContextKey } from "../utils/expectation-performance.util";

@Injectable()
export class ExpectationService extends TExtraCrudService<Expectation> {
	constructor(
		private readonly expectationRepository: ExpectationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(expectationRepository, rmsRMQClient);
	}

	private async mapExpectationResults(items: Expectation[]) {
		const context = await this.expectationRepository.loadBranchContext(items);
		const achievementsByExpectationId =
			await this.expectationRepository.loadBranchAchievementContext(context);
		return items.map((item) =>
			toExpectationResponseDto(item, context, achievementsByExpectationId),
		);
	}

	async findAll(
		planYearId: string,
		query: ExpectationParamsDto,
		user?: TCurrentUser,
	) {
		if (!user) {
			const result = await this.expectationRepository.findAll(
				planYearId,
				query,
			);
			return {
				count: result.count,
				items: await this.mapExpectationResults(result.items),
			} as unknown as Awaited<
				ReturnType<TExtraCrudService<Expectation>["findAll"]>
			>;
		}

		const result = await this.expectationRepository.findAll(planYearId, {
			...query,
			skip: undefined,
			take: undefined,
		});

		const visibleItems = result.items.filter((item) =>
			canViewExpectationTimeframe(user, item.timeframe),
		);
		const skip = query.skip ?? 0;
		const take = query.take ?? visibleItems.length;
		const items = visibleItems.slice(skip, skip + take);

		return {
			count: visibleItems.length,
			items: await this.mapExpectationResults(items),
		} as unknown as Awaited<
			ReturnType<TExtraCrudService<Expectation>["findAll"]>
		>;
	}

	async findOne(id: string, user?: TCurrentUser) {
		const item = await this.expectationRepository.findOne(id);
		if (!item) {
			throw new BadRequestException("item_not_found");
		}
		if (user) {
			assertExpectationPermission(user, "view", item.timeframe);
		}
		const [mapped] = await this.mapExpectationResults([item]);
		return mapped as unknown as Expectation;
	}

	async create(itemData: ExpectationRequestDto, user: TCurrentUser) {
		assertExpectationPermission(user, "create", itemData.timeframe);
		return await this.expectationRepository.create(itemData);
	}

	async update(
		id: string,
		itemData: ExpectationRequestDto,
		user: TCurrentUser,
	) {
		const existing = await this.expectationRepository.findOne(id);
		if (!existing) {
			throw new BadRequestException("item_not_found");
		}

		const timeframe = itemData.timeframe ?? existing.timeframe;
		assertExpectationPermission(user, "update", timeframe);

		if (
			existing.timeframe !== timeframe &&
			(existing.timeframe === EPlanTimeframe.WEEKLY ||
				timeframe === EPlanTimeframe.WEEKLY)
		) {
			assertExpectationPermission(user, "update", existing.timeframe);
		}

		const branchContext = await this.expectationRepository.loadBranchContext([
			existing,
		]);
		const achievementsByExpectationId =
			await this.expectationRepository.loadBranchAchievementContext(
				branchContext,
			);

		assertExpectationOverachievementRemarkUpdate(
			existing,
			itemData.overachievementRemark,
			branchContext.get(getBranchContextKey(existing)),
			achievementsByExpectationId,
		);

		return await this.expectationRepository.update(id, itemData);
	}

	async delete(id: string, user: TCurrentUser) {
		const existing = await this.expectationRepository.findOne(id);
		if (!existing) {
			throw new BadRequestException("item_not_found");
		}
		assertExpectationPermission(user, "delete", existing.timeframe);
		return await this.expectationRepository.delete(id);
	}
}
