import { EmployeePositionSizeLimit } from "@/so/entities/dms/storage-limit/employee-position-size-limit.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { DmsErrors } from "src/util/dms-errors";
import { EmployeePositionSizeLimitDto } from "../dtos/size-limit.dto";
import { EmployeePositionSizeLimitRepository } from "../repositories/employee-position-size-limit.repository";

@Injectable()
export class EmployeePositionSizeLimitService extends TExtraCrudService<EmployeePositionSizeLimit> {
	constructor(
		private readonly employeePositionSizeLimitRepository: EmployeePositionSizeLimitRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(employeePositionSizeLimitRepository, rmsRMQClient);
	}

	async create(itemData: EmployeePositionSizeLimitDto, user: TCurrentUser) {
		const positionSizeLimit =
			await this.employeePositionSizeLimitRepository.getPositionSizeLimitIdByEmployeePositionId(
				itemData.employeePositionId,
			);

		if (!positionSizeLimit) {
			throw new BadRequestException(DmsErrors.POSITION_STORAGE_LIMIT_NOT_FOUND);
		}

		if (
			positionSizeLimit.storageUsedBytes + itemData.storageLimitBytes >
			positionSizeLimit.storageLimitBytes
		) {
			throw new BadRequestException(DmsErrors.POSITION_STORAGE_LIMIT_EXCEEDED);
		}

		return await super.create(
			{
				...itemData,
				positionSizeLimitId: positionSizeLimit.id,
			},
			user,
		);
	}

	async update(
		id: string,
		itemData: EmployeePositionSizeLimitDto,
		user: TCurrentUser,
	) {
		return await super.update(
			id,
			{
				...itemData,
				positionSizeLimitId: undefined,
			},
			user,
		);
	}
}
