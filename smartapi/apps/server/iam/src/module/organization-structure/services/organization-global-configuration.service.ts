import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { GlobalOrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-global-configuration.entity";
import { GlobalOrganizationConfigurationRepository } from "../repositories/organization-global-configuration.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { GlobalOrganizationConfigurationDto } from "../dtos/organization-global-configuration.dto";
import { GlobalUnitConfigurationRepository } from "../repositories/unit-global-configuration.repository";
import { TransactionService } from "@/so/utils/services/transaction.service";

@Injectable()
export class GlobalOrganizationConfigurationService extends TExtraCrudService<GlobalOrganizationConfiguration> {
	private readonly logger = new Logger(
		GlobalOrganizationConfigurationService.name,
	);

	constructor(
		private readonly orgConfRepository: GlobalOrganizationConfigurationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly unitConfRepository: GlobalUnitConfigurationRepository,
		private readonly transactionService: TransactionService,
	) {
		super(orgConfRepository, rmsRMQClient);
	}

	async create(
		itemData: GlobalOrganizationConfigurationDto,
		user: TCurrentUser,
	): Promise<any> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const existingConfigs = await this.unitConfRepository.findOrgUnitsConf(
				itemData.organizationId,
				qr.manager,
			);

			const totalNumberOfUsers = existingConfigs.reduce(
				(acc, curr) => acc + (curr.numberOfEmployeesPerUnit || 0),
				0,
			);

			if (itemData.numberOfEmployeesPerOrganization < totalNumberOfUsers) {
				throw new BadRequestException("total_number_of_users_exceed_org_limit");
			}

			await this.orgConfRepository.create(itemData, qr.manager);
		});
	}

	async update(
		id: string,
		itemData: GlobalOrganizationConfigurationDto,
		user: TCurrentUser,
	): Promise<any> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const existingConfigs = await this.unitConfRepository.findOrgUnitsConf(
				itemData.organizationId,
				qr.manager,
			);

			const totalNumberOfUsers = existingConfigs.reduce(
				(acc, curr) => acc + (curr.numberOfEmployeesPerUnit || 0),
				0,
			);

			if (itemData.numberOfEmployeesPerOrganization < totalNumberOfUsers) {
				throw new BadRequestException("total_number_of_users_exceed_org_limit");
			}

			await this.orgConfRepository.update(id, itemData, qr.manager);
		});
	}
}
