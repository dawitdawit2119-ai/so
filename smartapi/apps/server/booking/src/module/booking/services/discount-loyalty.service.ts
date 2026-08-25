import { Inject, Injectable } from "@nestjs/common";
import { DiscountBulk } from "@/so/entities/booking/discount-bulk.entity";
import { DiscountBulkRepository } from "../repositories/discount-bulk.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { DiscountLoyalty } from "@/so/entities/booking/discount-loyality.entity";
import { DiscountLoyaltyRepository } from "../repositories/discount-loyality.repository";
import { DiscountLoyaltyDto } from "../dtos/discount-loyality.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class DiscountLoyaltyService extends TEntityCrudService<DiscountLoyalty> {
	constructor(
		private readonly discountBulkRepository: DiscountLoyaltyRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(discountBulkRepository, rmsRMQClient);
	}

	async createDiscount(itemData: DiscountLoyaltyDto): Promise<DiscountBulk[]> {
		return await this.discountBulkRepository.createDiscount(itemData);
	}

	async updateDiscount(
		id: string,
		itemData: DiscountLoyaltyDto,
	): Promise<DiscountBulk[]> {
		return await this.discountBulkRepository.updateDiscount(id, itemData);
	}

	async deactivate(id: string, tenantId: string) {
		return await this.discountBulkRepository.deactivate(id, tenantId);
	}

	async activate(id: string, tenantId: string) {
		return await this.discountBulkRepository.activate(id, tenantId);
	}

	async findAllTenants(
		query: QueryParamsDto<DiscountLoyalty>,
		tenantId: string,
	) {
		return await this.discountBulkRepository.findAllTenants(query, tenantId);
	}

	async findAllActiveTenants(
		query: QueryParamsDto<DiscountLoyalty>,
		tenantId: string,
	) {
		return await this.discountBulkRepository.findAllActiveTenants(
			query,
			tenantId,
		);
	}
}
