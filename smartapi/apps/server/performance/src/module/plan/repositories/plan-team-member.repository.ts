import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { EntityManager, Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { PlanTeamMember } from "@/so/entities/performance/plan/plan-team-member.entity";
import { PlanTeamMemberBulkCreateRequestDto } from "../dtos/request/plan-team-member.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class PlanTeamMemberRepository extends TExtraCrudRepository<PlanTeamMember> {
	constructor(
		@InjectRepository(PlanTeamMember)
		private readonly planTeamMemberRepo: Repository<PlanTeamMember>,
	) {
		super(planTeamMemberRepo, "planTeamId");
	}

	async bulkCreate(
		planTeamMemberBulkCreateRequestDto: PlanTeamMemberBulkCreateRequestDto,
	) {
		const { planTeamId, employeePositionIds } =
			planTeamMemberBulkCreateRequestDto;
		const planTeamMember = employeePositionIds.map((employeePositionId) => ({
			planTeamId,
			employeePositionId,
		}));
		return this.planTeamMemberRepo.save(planTeamMember);
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<PlanTeamMember>,
		manager?: EntityManager,
	): Promise<{ count: number; items: PlanTeamMember[] }> {
		const repo = manager
			? manager.getRepository(PlanTeamMember)
			: this.planTeamMemberRepo;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				planTeamId: parentId,
			} as any,
			...options,
			relations: {
				employeePosition: {
					employee: true,
				},
			},
		});

		return {
			count,
			items,
		};
	}
}
