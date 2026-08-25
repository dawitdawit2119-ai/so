import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import type { QueryParamsDto } from "../dtos/query-object.dto";
import type { TExtraCrudRepository } from "../repositories/extra-crud-repository";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { ERmqInjectionToken } from "../../enums/queue.enum";
import { TCurrentUser } from "../../../modules/auth/types/current-user.type";

@Injectable()
export class TExtraCrudService<T extends { id?: string }> {
	constructor(
		private readonly repository: TExtraCrudRepository<T>,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		protected readonly rmsRMQClient: ClientProxy,
	) {}

	async findAll(parentId: string, query: QueryParamsDto<T>) {
		return await this.repository.findAll(parentId, query);
	}

	async findOne(id: string, user?: TCurrentUser) {
		return await this.repository.findOne(id);
	}

	async create(itemData: any, user: TCurrentUser) {
		return await this.repository.create(itemData);
	}

	async update(id: string, itemData: any, user: TCurrentUser) {
		const oldItem = await this.repository.findOne(id);
		if (!oldItem) {
			throw new BadRequestException("item_not_found");
		}
		return await this.repository.update(id, itemData);
	}

	async delete(id: string, user: TCurrentUser) {
		const oldItem = await this.repository.findOneWithDeleted(id);
		if (!oldItem) {
			throw new BadRequestException("item_not_found");
		}
		return await this.repository.delete(id);
	}

	async softDelete(id: string, user?: TCurrentUser) {
		return await this.repository.softDelete(id);
	}

	async findAllArchived(parentId: string, query: QueryParamsDto<T>) {
		return await this.repository.findAllArchived(parentId, query);
	}

	async restore(id: string, user?: TCurrentUser) {
		return await this.repository.restore(id);
	}
}
