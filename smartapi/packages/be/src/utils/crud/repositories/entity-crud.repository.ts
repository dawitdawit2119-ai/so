import { Injectable } from "@nestjs/common";
import type { ObjectLiteral, Repository } from "typeorm";
import { IsNull, Not } from "typeorm";
import type { QueryParamsDto } from "../dtos/query-object.dto";
import { safeSave, safeSoftRemove, safeRestore } from "../../../modules/mezgeb";

@Injectable()
export class TEntityCrudRepository<T extends ObjectLiteral> {
	constructor(private readonly repository: Repository<T>) {}

	async findAll(query: QueryParamsDto<T>) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.repository.findAndCount(options);

		return {
			count,
			items,
		};
	}

	async findOne(id: string) {
		return await this.repository.findOne({
			where: {
				id,
			} as any,
		});
	}

	async findOneWithDeleted(id: string) {
		return await this.repository.findOne({
			where: {
				id,
			} as any,
			withDeleted: true,
		});
	}

	async create(itemData: any): Promise<T | T[]> {
		const items = this.repository.create(itemData);
		await this.repository.insert(items);
		return items;
	}

	async update(id: string, itemData: any) {
		return await safeSave(
			this.repository,
			{
				id,
			} as any,
			itemData,
		);
	}

	async delete(id: string) {
		return await this.repository
			.createQueryBuilder()
			.delete()
			.where("id = :id", { id })
			.execute();
	}

	async softDelete(id: string) {
		return await safeSoftRemove(this.repository, { id } as any);
	}

	async findAllArchived(query: QueryParamsDto<T>) {
		const options = {
			withDeleted: true,
			where: {
				deletedAt: Not(IsNull()),
			} as any,
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.repository.findAndCount(options);

		return {
			count,
			items,
		};
	}

	async restore(id: string) {
		return await safeRestore(this.repository, { id } as any);
	}

	getModelName() {
		return this.repository.metadata.name;
	}
}
