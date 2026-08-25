import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Injectable, Logger } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { UserRepository } from "src/module/user/repositories/user.repository";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { UnitConfigurationRepository } from "../repositories/unit-configuration.repository";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import {
	AddExternalReferenceNumberDto,
	AddInternalMemoReferenceNumberDto,
	AddReferenceNumberPrefixDto,
	DeleteReferenceNumberDto,
} from "../dtos/unit-configuration.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EmployeePositionChangeRequestService } from "./employee-position-change-request.service";

@Injectable()
export class UnitConfigurationService extends TExtraCrudService<UnitConfiguration> {
	private readonly logger = new Logger(UnitConfigurationService.name);

	constructor(
		private readonly unitConfRepository: UnitConfigurationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly employeePositionChangeRequestService: EmployeePositionChangeRequestService,
	) {
		super(unitConfRepository, rmsRMQClient);
	}

	async update(id: string, itemData: any, user: TCurrentUser) {
		const existing = await this.unitConfRepository.findOne(id);
		const updated = await super.update(id, itemData, user);

		if (
			existing?.isApprovalRequiredForPositionChange === true &&
			itemData.isApprovalRequiredForPositionChange === false
		) {
			const resolvedPositionChangeRequests =
				await this.employeePositionChangeRequestService.approvePendingForUnit(
					existing.unitId,
					user,
				);
			return { ...updated, resolvedPositionChangeRequests };
		}

		return updated;
	}

	async addExternalReferenceNumberPrefix(
		unitId: string,
		body: AddExternalReferenceNumberDto,
	) {
		return await this.unitConfRepository.addExternalReferenceNumberPrefix(
			unitId,
			body.externalReferenceNumberPrefix,
		);
	}

	async addInternalMemoReferenceNumberPrefix(
		unitId: string,
		body: AddInternalMemoReferenceNumberDto,
	) {
		return await this.unitConfRepository.addInternalMemoReferenceNumberPrefix(
			unitId,
			body.internalMemoReferenceNumberPrefix,
		);
	}

	async addReferenceNumberPrefix(
		unitId: string,
		body: AddReferenceNumberPrefixDto,
	) {
		return await this.unitConfRepository.addReferenceNumberPrefix(unitId, body);
	}

	async getReferenceNumber(unitId: string) {
		return await this.unitConfRepository.getReferenceNumber(unitId);
	}

	async deleteReferenceNumber(unitId: string, body: DeleteReferenceNumberDto) {
		return await this.unitConfRepository.deleteReferenceNumber(
			unitId,
			body.recordSequenceTypes,
		);
	}

	async findUnitsWithComplaintEnabled(
		query: QueryParamsDto<UnitConfiguration>,
	) {
		return this.unitConfRepository.findUnitsWithComplaintEnabled(query);
	}
}
