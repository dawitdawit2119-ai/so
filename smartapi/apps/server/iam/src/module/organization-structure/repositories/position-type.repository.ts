import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, IsNull, Repository } from "typeorm";
import {
	MigratePositionFromDto,
	MigratePositionFromParamsDto,
} from "../dtos/position-type.dto";

@Injectable()
export class PositionTypeRepository extends TExtraCrudRepository<PositionType> {
	constructor(
		@InjectRepository(PositionType)
		private readonly positionTypeRepo: Repository<PositionType>,
		@InjectRepository(Position)
		private readonly positionRepo: Repository<Position>,
	) {
		super(positionTypeRepo, "unitId");
	}

	async findAllCommon(
		query?: QueryParamsDto<PositionType>,
	): Promise<{ count: number; items: PositionType[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.positionTypeRepo.findAndCount({
			where: {
				isSystem: true,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findAllCommonAndUnit(
		unitId: string,
		query?: QueryParamsDto<PositionType>,
	): Promise<{ count: number; items: PositionType[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.positionTypeRepo.findAndCount({
			where: [{ isSystem: true }, { unitId: unitId }],
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findPositionTypes(): Promise<PositionType[]> {
		return await this.positionTypeRepo.find({
			select: {
				id: true,
				key: true,
			},
		});
	}

	async migratePositionFrom(
		paramDto: MigratePositionFromParamsDto,
		user: TCurrentUser,
	) {
		return await this.positionRepo.update(
			{
				unitId: user.employee.unitId,
				positionTypeId: paramDto.fromId,
			},
			{
				positionTypeId: paramDto.toId,
			},
		);
	}

	async migrateByPosition(
		toId: string,
		body: MigratePositionFromDto,
		user: TCurrentUser,
	) {
		return await this.positionRepo.update(
			{
				unitId: user.employee.unitId,
				...(body.positionIds && { id: In(body.positionIds) }),
			},
			{
				positionTypeId: toId,
			},
		);
	}
}
