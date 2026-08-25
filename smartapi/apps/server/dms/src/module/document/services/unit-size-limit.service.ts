import { UnitSizeLimit } from "@/so/entities/dms/storage-limit/unit-size-limit.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { DmsErrors } from "src/util/dms-errors";
import { UnitSizeLimitDto } from "../dtos/size-limit.dto";
import { UnitSizeLimitRepository } from "../repositories/unit-size-limit.repository";

@Injectable()
export class UnitSizeLimitService extends TExtraCrudService<UnitSizeLimit> {
	constructor(
		private readonly unitSizeLimitRepository: UnitSizeLimitRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(unitSizeLimitRepository, rmsRMQClient);
	}

	async create(itemData: UnitSizeLimitDto, user: TCurrentUser) {
		const organizationSizeLimit =
			await this.unitSizeLimitRepository.getOrganizationSizeLimitIdByUnitId(
				itemData.unitId,
			);

		const organizationSizeLimitId = organizationSizeLimit?.id;
		if (!organizationSizeLimitId) {
			throw new BadRequestException(DmsErrors.ORG_STORAGE_LIMIT_NOT_FOUND);
		}

		if (
			organizationSizeLimit.storageUsedBytes + itemData.storageLimitBytes >
			organizationSizeLimit.storageLimitBytes
		) {
			throw new BadRequestException(DmsErrors.ORG_STORAGE_LIMIT_EXCEEDED);
		}

		return await super.create(
			{
				...itemData,
				organizationSizeLimitId,
			},
			user,
		);
	}

	async update(id: string, itemData: UnitSizeLimitDto, user: TCurrentUser) {
		return await super.update(
			id,
			{
				...itemData,
				organizationSizeLimitId: undefined,
			},
			user,
		);
	}
}
