import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { OrganizationSetting } from "@/so/entities/iam/organization-structure/organization-setting.entity";
import { OrganizationSettingRepository } from "../repositories/organization-setting.repository";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ESettingType } from "@/so/utils/enums/iam/setting-type.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { CreateOrganizationSettingDto } from "../dtos/organization-setting.dto";

@Injectable()
export class OrganizationSettingService extends TExtraCrudService<OrganizationSetting> {
	private readonly logger = new Logger(OrganizationSettingService.name);

	constructor(
		private readonly orgSettingRepository: OrganizationSettingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly fileUploadService: FileUploadService,
	) {
		super(orgSettingRepository, rmsRMQClient);
	}

	async create(
		body: CreateOrganizationSettingDto,
		user: TCurrentUser,
	): Promise<OrganizationSetting | OrganizationSetting[]> {
		if (body.type === ESettingType.FILE) {
			body.value = null;
			body.metadata = body.fileInfo;
		}
		return super.create(body, user);
	}

	async update(
		id: string,
		body: any,
		user: TCurrentUser,
	): Promise<OrganizationSetting> {
		if (body.type === ESettingType.FILE) {
			body.value = null;
			body.metadata = body.fileInfo;
		}
		return super.update(id, body, user);
	}

	async findOne(id: string): Promise<OrganizationSetting | null> {
		const setting = await super.findOne(id);
		if (!setting) return null;
		return this.enrichWithPresigned(setting);
	}

	async findAll(
		parentId: string,
		query: QueryParamsDto<OrganizationSetting>,
	): Promise<{ count: number; items: OrganizationSetting[] }> {
		const result = await super.findAll(parentId, query);
		const enriched = await Promise.all(
			result.items.map((item) => this.enrichWithPresigned(item)),
		);
		return { count: result.count, items: enriched };
	}

	private async enrichWithPresigned(
		setting: OrganizationSetting,
	): Promise<OrganizationSetting> {
		if (setting.type === ESettingType.FILE && setting.metadata) {
			const { presigned } = await this.fileUploadService.getDownloadPresigned(
				setting.metadata,
			);
			return { ...setting, presigned };
		}
		return setting;
	}
}
