import { Inject, Injectable } from "@nestjs/common";
import { DiscountBulk } from "@/so/entities/booking/discount-bulk.entity";
import { DiscountBulkRepository } from "../repositories/discount-bulk.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { DiscountBulkDto } from "../dtos/discount-bulk.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class DiscountBulkService extends TEntityCrudService<DiscountBulk> {
	constructor(
		private readonly discountBulkRepository: DiscountBulkRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(discountBulkRepository, rmsRMQClient);
	}

	async createDiscount(itemData: DiscountBulkDto): Promise<DiscountBulk[]> {
		return await this.discountBulkRepository.createDiscount(itemData);
	}

	async updateDiscount(
		id: string,
		itemData: DiscountBulkDto,
	): Promise<DiscountBulk[]> {
		return await this.discountBulkRepository.updateDiscount(id, itemData);
	}

	async deactivate(id: string, tenantId: string) {
		return await this.discountBulkRepository.deactivate(id, tenantId);
	}

	async activate(id: string, tenantId: string) {
		return await this.discountBulkRepository.activate(id, tenantId);
	}

	async findAllTenants(query: QueryParamsDto<DiscountBulk>, tenantId: string) {
		return await this.discountBulkRepository.findAllTenants(query, tenantId);
	}

	async findAllActiveTenants(
		query: QueryParamsDto<DiscountBulk>,
		tenantId: string,
	) {
		return await this.discountBulkRepository.findAllActiveTenants(
			query,
			tenantId,
		);
	}

	async checkBulkForBookingGroup(
		bookingGroupId: string,
		user: TCurrentUser,
		tenantId: string,
	) {
		return await this.discountBulkRepository.checkBulkForBookingGroup(
			bookingGroupId,
			user,
			tenantId,
		);
	}
}
