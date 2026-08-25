import { Injectable } from "@nestjs/common";
import type { QueryParamsDto } from "../dtos/query-object.dto";
import type { TEntityCrudRepository } from "../repositories/entity-crud.repository";
import type { TRelationCrudRepository } from "../repositories/relation-crud.repository";
import { TCurrentUser } from "../../../modules/auth/types/current-user.type";

@Injectable()
export class TRelationCrudService<T, U, V> {
	constructor(private readonly repository: TRelationCrudRepository<T, U, V>) {}

	async givenFirst(firstId: string, query: QueryParamsDto<V>) {
		return await this.repository.givenFirst(firstId, query);
	}

	async givenSecond(secondId: string, query: QueryParamsDto<U>) {
		return await this.repository.givenSecond(secondId, query);
	}

	async assignFirstsForSecond(
		secondId: string,
		firstIds: string[],
		itemData?: any,
	) {
		return await this.repository.assignFirstsForSecond(
			secondId,
			firstIds,
			itemData,
		);
	}

	async assignSecondsForFirst(
		firstId: string,
		secondIds: string[],
		itemData?: any,
	) {
		return await this.repository.assignSecondsForFirst(
			firstId,
			secondIds,
			itemData,
		);
	}

	async delete(id: string) {
		return await this.repository.delete(id);
	}

	async removeFirstsForSecond(secondId: string, firstIds: string[]) {
		return await this.repository.removeFirstsForSecond(secondId, firstIds);
	}

	async removeSecondsForFirst(firstId: string, secondIds: string[]) {
		return await this.repository.removeSecondsForFirst(firstId, secondIds);
	}

	async findOne(id: string, user?: TCurrentUser) {
		return await this.repository.findOne(id);
	}
}
