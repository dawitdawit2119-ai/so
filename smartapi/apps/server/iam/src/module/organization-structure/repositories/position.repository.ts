import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
	DataSource,
	EntityManager,
	IsNull,
	MoreThanOrEqual,
	Not,
	Repository,
} from "typeorm";
import { PositionDto } from "../dtos/position.dto";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { PositionPermission } from "@/so/entities/iam/organization-structure/position-permission.entity";
import { PositionPositionType } from "@/so/entities/iam/organization-structure/position-position-type.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { In } from "typeorm";
import { safeSave } from "@/so/modules/mezgeb";

@Injectable()
export class PositionRepository extends TExtraCrudRepository<Position> {
	constructor(
		@InjectRepository(Position)
		private readonly positionRepo: Repository<Position>,
		private readonly dataSource: DataSource,
	) {
		super(positionRepo, "unitId");
	}

	async findChildPositions(
		parentId: string,
		query?: QueryParamsDto<Position>,
		manager?: EntityManager,
	): Promise<{ count: number; items: Position[] }> {
		const repo = manager ? manager.getRepository(Position) : this.positionRepo;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				parentPositionId: parentId,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findAllByPositionTypeKey(
		unitId: string,
		key: string,
		query?: QueryParamsDto<Position>,
	): Promise<{ count: number; items: Position[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.positionRepo.findAndCount({
			where: {
				unitId,
				positionType: { key },
			},
			...options,
		});

		return { count, items };
	}

	async findAllByRank(
		unitId: string,
		rank: number,
		query?: QueryParamsDto<Position>,
	): Promise<{ count: number; items: Position[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.positionRepo.findAndCount({
			where: { unitId, rank },
			...options,
		});

		return { count, items };
	}

	async findOtherPositionsInTheSameUnit(
		unitId: string,
		currentPositionId: string,
		query?: QueryParamsDto<Position>,
		purpose: "receive" | "assign" = "receive",
	): Promise<{ count: number; items: Position[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};
		options.order.rank = options.order?.rank || "ASC";

		const positionTypeFlag =
			purpose === "assign"
				? { canAssignRecord: true }
				: { canReceiveRecord: true };

		const [items, count] = await this.positionRepo.findAndCount({
			where: {
				unitId,
				id: Not(currentPositionId),
				positionType: {
					positionTypeConfigurations: positionTypeFlag,
				},
			},
			...options,
		});

		return { count, items };
	}

	async findAllForExport(parentId: string): Promise<Position[]> {
		return await this.positionRepo.find({
			where: {
				unitId: parentId,
			},
			relations: {
				parentPosition: true,
				positionType: true,
			},
		});
	}

	async bulkCreatePositions(manager: EntityManager, positions: Position[]) {
		const repo = manager.getRepository(Position);
		const flatPositions = positions.map((position) => {
			const { parentPosition, subPositions, ...flatPosition } = position;
			return flatPosition;
		});
		const createdPositions = repo.create(flatPositions);

		await repo.upsert(createdPositions, {
			conflictPaths: {
				unitId: true,
				key: true,
			},
		});
	}

	async getCurrentEmployeesByPositionId(positionId: string) {
		return await this.dataSource.getRepository(Employee).find({
			where: {
				employeePositions: {
					positionId: positionId,
					isCurrent: true,
				},
			},
			relations: {
				user: true,
				employeePositions: true,
			},
			select: {
				organizationId: true,
				employeePositions: {
					id: true,
				},
				status: true,
				id: true,
				isCurrent: true,
				name: true,
				user: {
					name: true,
					email: true,
					hasSetPassword: true,
					username: true,
					phoneNumber: true,
					id: true,
					sharepointId: true,
					userType: true,
					status: true,
				},
			},
		});
	}

	async getParentPositionRank(positionId: string): Promise<number> {
		const position = await this.dataSource.getRepository(Position).findOne({
			where: { id: positionId },
			select: { rank: true, id: true, key: true },
		});

		if (!position) {
			throw new BadRequestException("position_not_found");
		}

		return position.rank;
	}

	async create(itemData: PositionDto): Promise<any> {
		const permissions = [];
		const unit = await this.dataSource.getRepository(Unit).findOne({
			where: {
				id: itemData.unitId,
			},
			select: {
				id: true,
				key: true,
			},
		});
		if (!unit) {
			throw new BadRequestException("unit_not_found");
		}

		// if (itemData.positionTypeId) {
		// 	permissions = await this.getPositionPermission(itemData.positionTypeId);
		// }

		const rank = itemData.parentPositionId
			? (await this.getParentPositionRank(itemData.parentPositionId)) + 1
			: 0;

		const items = this.positionRepo.create({
			...itemData,
			rank: rank,
			// positionPermission: permissions,
			key: `${unit.key}/${itemData.key}`,
		});

		await this.positionRepo.save(items);

		if (items.positionTypeId) {
			await this.dataSource.getRepository(PositionPositionType).upsert(
				{
					positionId: items.id,
					positionTypeId: items.positionTypeId,
				},
				["positionId", "positionTypeId"],
			);
		}

		return items;
	}

	async update(id: string, itemData: PositionDto) {
		return await this.dataSource.transaction(async (manager) => {
			const existing = await manager.getRepository(Position).findOne({
				where: { id },
				relations: { positionPermission: true },
				select: {
					id: true,
					positionTypeId: true,
					parentPositionId: true,
					key: true,
				},
			});

			if (!existing) {
				throw new BadRequestException("position_not_found");
			}

			const hasPositionTypeUpdate = Object.prototype.hasOwnProperty.call(
				itemData,
				"positionTypeId",
			);
			const newPositionTypeId = itemData.positionTypeId;

			// const oldType = existing.positionTypeId;
			// const newType = itemData.positionTypeId;

			// let permissions = undefined;

			const rank = !itemData.parentPositionId
				? 0
				: existing.parentPositionId === itemData.parentPositionId
					? existing.rank
					: (await this.getParentPositionRank(itemData.parentPositionId)) + 1;

			// if (
			// 	(oldType && newType && oldType !== newType) ||
			// 	(oldType && !newType) ||
			// 	(!oldType && newType)
			// ) {
			// 	await manager
			// 		.getRepository(PositionPermission)
			// 		.delete({ positionId: id });

			// 	permissions = [];
			// 	if (newType) {
			// 		permissions = await this.getPositionPermission(newType);
			// 	}
			// }

			itemData.rank = rank;

			const item = this.positionRepo.create(
				itemData,
				// ...(permissions !== undefined
			);
			await safeSave(
				manager.getRepository(Position),
				{
					id,
				},
				item,
			);

			if (hasPositionTypeUpdate) {
				const positionPositionTypeRepo =
					manager.getRepository(PositionPositionType);

				if (
					existing.positionTypeId &&
					existing.positionTypeId !== newPositionTypeId
				) {
					await positionPositionTypeRepo.delete({
						positionId: id,
						positionTypeId: existing.positionTypeId,
					});
				}

				if (newPositionTypeId) {
					await positionPositionTypeRepo.upsert(
						{
							positionId: id,
							positionTypeId: newPositionTypeId,
						},
						["positionId", "positionTypeId"],
					);
				}
			}

			return item;
		});
	}

	private async getPositionPermission(newType: any) {
		const items = await this.dataSource.getRepository(Permission).find({
			where: {
				positionTypePermissions: {
					positionTypeId: newType,
				},
			},
			select: { id: true },
		});
		const permissions = items.map((item) => ({ permissionId: item.id }));
		return permissions;
	}

	async findPositionsParallelAndBelow(
		user: TCurrentUser,
		query?: QueryParamsDto<Position>,
	): Promise<{ count: number; items: Position[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};
		options.order.rank = options.order?.rank || "ASC";

		const [items, count] = await this.positionRepo.findAndCount({
			where: {
				rank: MoreThanOrEqual(user.employee.position.rank),
				unitId: user.employee.unitId,
				id: Not(user.employee.position.id),
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findAllPosition(
		user: TCurrentUser,
		query?: QueryParamsDto<Position>,
	): Promise<{ count: number; items: Position[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};

		options.order.rank = options.order?.rank || "ASC";

		const [items, count] = await this.positionRepo.findAndCount({
			where: {
				unitId: user.employee.unitId,
				id: Not(user.employee.position.id),
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findImmediateChildPosition(
		user: TCurrentUser,
		query?: QueryParamsDto<Position>,
	): Promise<{ count: number; items: Position[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};
		options.order.rank = options.order?.rank || "ASC";

		const [items, count] = await this.positionRepo.findAndCount({
			where: {
				parentPositionId: user.employee.position.id,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findParallelAndImmediateChildPosition(
		user: TCurrentUser,
		query?: QueryParamsDto<Position>,
	): Promise<{ count: number; items: Position[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};
		options.order.rank = options.order?.rank || "ASC";

		const [items, count] = await this.positionRepo.findAndCount({
			where: {
				parentPositionId: In([
					user.employee.position.id,
					user.employee.position.parentPositionId,
				]),
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findSecondLevelPositions(
		unitId: string,
		query?: QueryParamsDto<Position>,
	): Promise<{ count: number; items: Position[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.positionRepo.findAndCount({
			where: {
				unitId,
				parentPosition: {
					parentPositionId: IsNull(),
				},
			},
			...options,
		});

		return { count, items };
	}

	async changeParentPosition(positionId: string, newParentId: string) {
		if (positionId === newParentId) {
			throw new BadRequestException(
				"parent_position_must_be_different_from_current_position",
			);
		}
		const [position, newParent] = await Promise.all([
			this.positionRepo.findOne({
				where: { id: positionId },
				select: { id: true, parentPositionId: true, rank: true, unitId: true },
			}),
			newParentId
				? this.positionRepo.findOne({
						where: { id: newParentId },
						select: { id: true, unitId: true, rank: true },
					})
				: Promise.resolve(null),
		]);

		if (!position) {
			throw new BadRequestException("position_not_found");
		}

		if (newParentId && !newParent) {
			throw new BadRequestException("new_parent_position_not_found");
		}

		if (newParent && newParent.unitId !== position.unitId) {
			throw new BadRequestException("parent_position_must_be_in_same_unit");
		}

		if (position.parentPositionId === newParentId) {
			throw new BadRequestException("same_parent");
		}

		const newRank = newParent ? newParent.rank + 1 : 0;

		await safeSave(
			this.positionRepo,
			{
				id: positionId,
			},
			{
				parentPositionId: newParentId,
				rank: newRank,
			},
		);
	}
}
