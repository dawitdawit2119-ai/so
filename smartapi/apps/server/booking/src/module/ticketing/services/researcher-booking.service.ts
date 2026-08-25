import {
	BadRequestException,
	HttpException,
	HttpStatus,
	Inject,
	Injectable,
} from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ResearcherBookingRepository } from "../repositories/researcher-booking.repository";
import { ResearcherBooking } from "@/so/entities/ticketing/researcher-booking.entity";
import { HeritageAssetPricing } from "@/so/entities/ticketing/heritage-asset-pricing.entity";
import { ResearcherBookingAssetPayment } from "@/so/entities/ticketing/researcher-booking-asset-payment.entity";
import { ResearcherBookingAsset } from "@/so/entities/ticketing/researcher-booking-asset.entity";
import { ResearcherBookingPayment } from "@/so/entities/ticketing/researcher-booking-payment.entity";
import { CreateResearcherBookingDto } from "../dtos/researcher-booking.dto";
import { TicketBookingPaymentRepository } from "../repositories/ticket-booking-payment.repository";
import { DataSource, In } from "typeorm";
import { HeritageAsset } from "@/so/entities/ticketing/heritage-asset.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ResearcherBookingService extends TExtraCrudService<ResearcherBooking> {
	constructor(
		private readonly researcherBookingRepository: ResearcherBookingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly ticketBookingPaymentRepository: TicketBookingPaymentRepository,
		private readonly dataSource: DataSource,
	) {
		super(researcherBookingRepository, rmsRMQClient);
	}

	async create(itemData: CreateResearcherBookingDto) {
		return await this.dataSource.manager.transaction(async (manager) => {
			const pricings = await manager.find(HeritageAssetPricing, {
				where: { heritageAssetId: In(itemData.assets) },
			});

			const asset = await manager.findOne(HeritageAsset, {
				where: {
					id: itemData.assets[0],
				},
			});

			const tenantId = asset.tenantId;

			const pricingMap = new Map(pricings.map((p) => [p.heritageAssetId, p]));

			let totalAmount = 0;
			const bookingAssets = itemData.assets.map((assetId) => {
				const pricing = pricingMap.get(assetId);
				if (!pricing) {
					throw new BadRequestException(`Price is not set for ${assetId}`);
				}

				totalAmount += pricing.price;

				return {
					heritageAssetId: assetId,
					tenantId: tenantId,
					researchBookingAssetPayments: [
						{
							tenantId: tenantId,
							amount: pricing.price,
							heritageAssetPricing: pricing.id,
						},
					],
				};
			});

			return this.researcherBookingRepository.create({
				...itemData,
				researchBookingAssets: bookingAssets,
				researchBookingPayments: [
					{
						crvNumber:
							await this.ticketBookingPaymentRepository.generateCrvNumber(
								manager,
							),
						totalAmount,
						tenantId: tenantId,
						researchBookingAssetPayments: bookingAssets.flatMap(
							(asset) => asset.researchBookingAssetPayments,
						),
					},
				],
			});
		});
	}
}
