import { BadRequestException, Injectable } from "@nestjs/common";
import { ObjectLiteral, Repository } from "typeorm";
import { QueryParamsDto } from "../dtos/query-object.dto";
import { safeSave } from "../../../modules/mezgeb";

@Injectable()
export class FileCrudRepository<T extends ObjectLiteral> {
	constructor(
		private readonly fileRepository: Repository<T>,
		private readonly parentFieldName?: string,
	) {}

	async create(itemData: T): Promise<T> {
		const items = this.fileRepository.create(itemData);
		await this.fileRepository.insert(items);
		return items;
	}

	async findAll(
		query: QueryParamsDto<T>,
		parentId?: string,
	): Promise<{ count: number; items: T[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const where: any = {};
		if (this.parentFieldName && parentId !== undefined) {
			where[this.parentFieldName] = parentId;
		}

		const [items, count] = await this.fileRepository.findAndCount({
			where,
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findOne(id: string): Promise<T | null> {
		return await this.fileRepository.findOne({
			where: {
				id,
			} as any,
		});
	}

	async update(id: string, itemData: any) {
		const item: any = this.fileRepository.create(itemData);
		await safeSave(
			this.fileRepository,
			{
				id,
			} as any,
			itemData,
		);
		return item;
	}

	async changeStatus(id: string, isCurrent: boolean) {
		const fileExist = await this.fileRepository.existsBy({ id } as any);

		if (!fileExist) {
			throw new BadRequestException(`File with id ${id} not found`);
		}

		if (!isCurrent) {
			try {
				await this.fileRepository.delete(id);
			} catch (error) {
				await this.fileRepository.update(id, {
					isCurrent,
				} as any);
			}
		} else {
			await this.fileRepository.update(id, {
				isCurrent,
			} as any);
		}

		return;
	}

	async delete(id: string) {
		return await this.fileRepository.delete(id);
	}

	async uploadStatus(payload: {
		id: string;
		status: "COMPLETED" | "FAILED";
		// parentFieldId: string;
	}) {
		const file = await this.fileRepository.findOne({
			where: {
				id: payload.id,
			} as any,
			select: {
				id: true,
				uploadedSuccessfully: true,
			} as any,
		});

		if (!file) {
			throw new Error(`File with id ${payload.id} not found`);
		}

		if (file.uploadedSuccessfully)
			throw new Error(
				`File with id ${payload.id} already uploaded successfully`,
			);

		if (payload.status === "COMPLETED") {
			// If parentFieldName is set and itemData has the parent id, update previous records' isCurrent to false
			await this.fileRepository.manager.transaction(async (manager) => {
				// if (this.parentFieldName) {
				// 	await manager.update(
				// 		this.fileRepository.target,
				// 		{
				// 			[this.parentFieldName]: payload.parentFieldId,
				// 			isCurrent: true,
				// 		} as any,
				// 		{ isCurrent: false } as any,
				// 	);
				// }
				await manager.update(this.fileRepository.target, payload.id, {
					uploadedSuccessfully: true,
					isCurrent: true,
				} as any);
			});
		} else {
			await this.fileRepository.delete(payload.id);
		}
	}

	getModelName() {
		return this.fileRepository.metadata.name;
	}
}
