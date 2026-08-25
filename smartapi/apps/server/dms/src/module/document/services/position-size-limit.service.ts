import { PositionSizeLimit } from "@/so/entities/dms/storage-limit/position-size-limit.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { DmsErrors } from "src/util/dms-errors";
import { PositionSizeLimitDto } from "../dtos/size-limit.dto";
import { PositionSizeLimitRepository } from "../repositories/position-size-limit.repository";

@Injectable()
export class PositionSizeLimitService extends TExtraCrudService<PositionSizeLimit> {
	constructor(
		private readonly positionSizeLimitRepository: PositionSizeLimitRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(positionSizeLimitRepository, rmsRMQClient);
	}

	async create(itemData: PositionSizeLimitDto, user: TCurrentUser) {
		const unitSizeLimit =
			await this.positionSizeLimitRepository.getUnitSizeLimitIdByPositionId(
				itemData.positionId,
			);

		if (!unitSizeLimit) {
			throw new BadRequestException(DmsErrors.UNIT_STORAGE_LIMIT_NOT_FOUND);
		}

		const unitSizeLimitId = unitSizeLimit.id;

		if (
			unitSizeLimit.storageUsedBytes + itemData.storageLimitBytes >
			unitSizeLimit.storageLimitBytes
		) {
			throw new BadRequestException(DmsErrors.UNIT_STORAGE_LIMIT_EXCEEDED);
		}

		return await super.create(
			{
				...itemData,
				unitSizeLimitId,
			},
			user,
		);
	}

	async update(id: string, itemData: PositionSizeLimitDto, user: TCurrentUser) {
		return await super.update(
			id,
			{
				...itemData,
				unitSizeLimitId: undefined,
			},
			user,
		);
	}
}
