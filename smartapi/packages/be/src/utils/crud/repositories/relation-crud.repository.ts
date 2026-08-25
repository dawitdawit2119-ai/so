import { Injectable } from "@nestjs/common";
import { In, type ObjectLiteral, type Repository } from "typeorm";
import type { QueryParamsDto } from "../dtos/query-object.dto";

@Injectable()
export class TRelationCrudRepository<
	T extends ObjectLiteral,
	U extends ObjectLiteral,
	V extends ObjectLiteral,
> {
	constructor(
		private readonly repository: Repository<T>,
		private readonly firstRepository: Repository<U>,
		private readonly secondRepository: Repository<V>,
		private readonly repositoryName: string,
		private readonly firstFieldName: string,
		private readonly secondFieldName: string,
	) {}

	async givenFirst(firstId: string, query: QueryParamsDto<V>) {
		const { skip = undefined, take = undefined, order = {} } = query || {};

		try {
			const [result, count] = await this.secondRepository.findAndCount({
				where: {
					[this.repositoryName]: {
						[this.firstFieldName]: firstId,
					},
				} as any,
				skip,
				take,
				order,
			});

			return {
				count,
				items: result,
			};
		} catch (error) {
			console.error("Error in givenFirst:", error);
			throw error;
		}
	}

	async givenSecond(secondId: string, query: QueryParamsDto<U>) {
		const { skip, take, order } = query;

		try {
			const [result, count] = await this.firstRepository.findAndCount({
				where: {
					[this.repositoryName]: {
						[this.secondFieldName]: secondId,
					},
				} as any,
				skip,
				take,
				order,
			});

			return {
				count,
				items: result,
			};
		} catch (error) {
			console.error("Error in givenSecond:", error);
			throw error;
		}
	}

	async assignFirstsForSecond(
		secondId: string,
		firstIds: string[],
		payload?: any,
	) {
		try {
			const itemData = this.repository.create(
				firstIds.map((firstId) => ({
					...payload,
					[this.firstFieldName]: firstId,
					[this.secondFieldName]: secondId,
				})) as any,
			);
			await this.repository.manager.transaction(async (entityManager) => {
				await entityManager.delete(this.repository.target, {
					[this.secondFieldName]: secondId,
				} as any);
				await entityManager.insert(this.repository.target, itemData);
			});

			return {
				count: itemData.length,
				items: itemData,
			};
		} catch (error) {
			console.error("Error in assignSecond:", error);
			throw error;
		}
	}

	async assignSecondsForFirst(
		firstId: string,
		secondsIds: string[],
		payload?: any,
	) {
		try {
			const itemData = this.repository.create(
				secondsIds.map((secondId) => ({
					...payload,
					[this.firstFieldName]: firstId,
					[this.secondFieldName]: secondId,
				})) as any,
			);

			await this.repository.manager.transaction(async (entityManager) => {
				await entityManager.delete(this.repository.target, {
					[this.firstFieldName]: firstId,
				} as any);
				await entityManager.insert(this.repository.target, itemData);
			});

			return {
				count: itemData.length,
				items: itemData,
			};
		} catch (error) {
			console.error("Error in assignFirst:", error);
			throw error;
		}
	}

	async delete(id: string) {
		await this.repository.delete({
			id,
		} as any);
	}

	async removeFirstsForSecond(secondId: string, firstIds: string[]) {
		await this.repository.delete({
			[this.secondFieldName]: secondId,
			[this.firstFieldName]: In(firstIds),
		} as any);
	}

	async removeSecondsForFirst(firstId: string, secondIds: string[]) {
		await this.repository.delete({
			[this.firstFieldName]: firstId,
			[this.secondFieldName]: In(secondIds),
		} as any);
	}

	async findOne(id: string) {
		return await this.repository.findOne({
			where: {
				id: id,
			},
		} as any);
	}
}
