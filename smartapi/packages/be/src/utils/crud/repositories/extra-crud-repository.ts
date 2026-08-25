import { Injectable } from "@nestjs/common";
import type { EntityManager, ObjectLiteral, Repository } from "typeorm";
import { IsNull, Not } from "typeorm";
import type { QueryParamsDto } from "../dtos/query-object.dto"; // Import QueryParamsDto
import { safeSave, safeSoftRemove, safeRestore } from "../../../modules/mezgeb";

@Injectable()
export class TExtraCrudRepository<T extends ObjectLiteral> {
	constructor(
		private readonly repository: Repository<T>,
		private readonly parentFieldName: string, // Parent field name for relationships
	) {}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<T>,
		manager?: EntityManager,
	): Promise<{ count: number; items: T[] }> {
		const repo = manager
			? manager.getRepository<T>(this.repository.metadata.target)
			: this.repository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				[this.parentFieldName]: parentId,
			} as any,
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findOne(id: string, manager?: EntityManager): Promise<T | null> {
		const repo = manager
			? manager.getRepository<T>(this.repository.metadata.target)
			: this.repository;
		return await repo.findOne({
			where: {
				id,
			} as any,
		});
	}

	async findOneWithDeleted(
		id: string,
		manager?: EntityManager,
	): Promise<T | null> {
		const repo = manager
			? manager.getRepository<T>(this.repository.metadata.target)
			: this.repository;
		return await repo.findOne({
			where: {
				id,
			} as any,
			withDeleted: true,
		});
	}

	async create(itemData: any, manager?: EntityManager): Promise<T | T[]> {
		const repo = manager
			? manager.getRepository<T>(this.repository.metadata.target)
			: this.repository;
		const items = repo.create(itemData);
		await repo.insert(items);
		return items;
	}

	async update(id: string, itemData: any, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository<T>(this.repository.metadata.target)
			: this.repository;
		const item: any = repo.create(itemData);
		await safeSave(
			repo,
			{
				id,
			} as any,
			item,
		);
		return item;
	}

	async delete(id: string, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository<T>(this.repository.metadata.target)
			: this.repository;
		return await repo
			.createQueryBuilder()
			.delete()
			.where("id = :id", { id })
			.execute();
	}

	async softDelete(id: string, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository<T>(this.repository.metadata.target)
			: this.repository;
		return await safeSoftRemove(repo, { id } as any);
	}

	async findAllArchived(
		parentId: string,
		query?: QueryParamsDto<T>,
		manager?: EntityManager,
	): Promise<{ count: number; items: T[] }> {
		const repo = manager
			? manager.getRepository<T>(this.repository.metadata.target)
			: this.repository;
		const options = {
			withDeleted: true,
			where: {
				[this.parentFieldName]: parentId,
				deletedAt: Not(IsNull()),
			} as any,
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount(options);

		return {
			count,
			items,
		};
	}

	async restore(id: string, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository<T>(this.repository.metadata.target)
			: this.repository;
		return await safeRestore(repo, { id } as any);
	}

	getModelName() {
		return this.repository.metadata.name;
	}
}
