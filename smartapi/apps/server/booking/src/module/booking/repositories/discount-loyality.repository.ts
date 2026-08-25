import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
	FindOptionsWhere,
	LessThanOrEqual,
	MoreThanOrEqual,
	type Repository,
} from "typeorm";
import { DiscountLoyalty } from "@/so/entities/booking/discount-loyality.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { DiscountLoyaltyDto } from "../dtos/discount-loyality.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class DiscountLoyaltyRepository extends TEntityCrudRepository<DiscountLoyalty> {
	constructor(
		@InjectRepository(DiscountLoyalty)
		private readonly userRepo: Repository<DiscountLoyalty>,
	) {
		super(userRepo);
	}

	async findAllTenantsBase(
		query: QueryParamsDto<DiscountLoyalty>,
		tenantId: string,
		extraWhere: FindOptionsWhere<DiscountLoyalty> = {},
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};
		const [items, count] = await this.userRepo.findAndCount({
			where: {
				tenantId,
				...extraWhere,
			},
			...options,
		});

		return { count, items };
	}

	async findAllTenants(
		query: QueryParamsDto<DiscountLoyalty>,
		tenantId: string,
	) {
		return this.findAllTenantsBase(query, tenantId);
	}

	async findAllActiveTenants(
		query: QueryParamsDto<DiscountLoyalty>,
		tenantId: string,
	) {
		const now = new Date();
		return this.findAllTenantsBase(query, tenantId, {
			isActive: true,
			startDate: LessThanOrEqual(now),
			endDate: MoreThanOrEqual(now),
		});
	}

	async createDiscount(itemData: DiscountLoyaltyDto): Promise<any> {
		const loyaltyDiscount = this.userRepo.create({
			amount: itemData.amount,
			loyaltyCount: itemData.loyaltyCount,
			currency: itemData.currency,
			discountType: itemData.discountType,
			loyaltyValidationPeriod: itemData.loyaltyValidationPeriod,
			endDate: new Date(itemData.endDate),
			startDate: new Date(itemData.startDate),
			localeEndDate: {
				am: await formatEthiopianDateAmharic(
					new Date(itemData.endDate).getTime(),
				),
			},
			localeStartDate: {
				am: await formatEthiopianDateAmharic(
					new Date(itemData.startDate).getTime(),
				),
			},
			key: itemData.key,
			name: itemData.name,
			description: itemData.description,
			isActive: true,
			tenantId: itemData.tenantId,
		});

		await this.userRepo.insert(loyaltyDiscount);
		return loyaltyDiscount;
	}

	async updateDiscount(id: string, itemData: DiscountLoyaltyDto): Promise<any> {
		await this.getDiscount(id, itemData.tenantId);

		const loyaltyDiscount = await this.userRepo.create({
			amount: itemData.amount,
			loyaltyCount: itemData.loyaltyCount,
			currency: itemData.currency,
			discountType: itemData.discountType,
			loyaltyValidationPeriod: itemData.loyaltyValidationPeriod,
			endDate: new Date(itemData.endDate),
			startDate: new Date(itemData.startDate),
			localeEndDate: {
				am: await formatEthiopianDateAmharic(
					new Date(itemData.endDate).getTime(),
				),
			},
			localeStartDate: {
				am: await formatEthiopianDateAmharic(
					new Date(itemData.startDate).getTime(),
				),
			},
			key: itemData.key,
			name: itemData.name,
			description: itemData.description,
			isActive: true,
			tenantId: itemData.tenantId,
		});

		await this.userRepo.update(id, loyaltyDiscount);

		return loyaltyDiscount;
	}

	private async getDiscount(id: string, tenantId: string) {
		const discount = await this.userRepo.findOne({
			where: {
				id,
				tenantId,
			},
		});

		if (!discount) {
			throw new BadRequestException("discount_not_found");
		}

		return discount;
	}

	async activate(id: string, tenantId: string) {
		const discount = await this.getDiscount(id, tenantId);

		if (discount.isActive)
			throw new BadRequestException("discount_already_active");

		await this.userRepo.update(id, {
			isActive: true,
		});
	}

	async deactivate(id: string, tenantId: string) {
		const discount = await this.getDiscount(id, tenantId);

		if (!discount.isActive)
			throw new BadRequestException("discount_already_inactive");

		await this.userRepo.update(id, {
			isActive: false,
		});
	}
}
