import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { SiteSetting } from "@/so/entities/iam/site/site-setting.entity";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { SiteSettingRepository } from "../repositories/site-setting.repository";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { ESettingType } from "@/so/utils/enums/iam/setting-type.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { CreateSiteSettingDto } from "../dtos/site-setting.dto";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";

@Injectable()
export class SiteSettingService extends TExtraCrudService<SiteSetting> {
	constructor(
		private readonly siteSettingRepository: SiteSettingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly fileUploadService: FileUploadService,
	) {
		super(siteSettingRepository, rmsRMQClient);
	}

	async getFileUploadKey(options: MinioFileOptions) {
		return await this.fileUploadService.getFileUploadKey(
			options,
			EMinioBucket.SITE_SETTINGS,
		);
	}

	async bulkCreate(
		body: CreateSiteSettingDto[],
		user: TCurrentUser,
	): Promise<SiteSetting[]> {
		const prepared = body.map((item) => {
			if (item.type === ESettingType.FILE) {
				item.value = null;
				item.metadata = item.fileInfo;
			}
			return item;
		});
		return this.siteSettingRepository.bulkCreate(prepared);
	}

	async create(
		body: CreateSiteSettingDto,
		user: TCurrentUser,
	): Promise<SiteSetting | SiteSetting[]> {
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
	): Promise<SiteSetting> {
		if (body.type === ESettingType.FILE) {
			body.value = null;
			body.metadata = body.fileInfo;
		}
		return super.update(id, body, user);
	}

	async findOne(id: string): Promise<SiteSetting | null> {
		const setting = await super.findOne(id);
		if (!setting) return null;
		return this.enrichWithPresigned(setting);
	}

	async findAll(
		parentId: string,
		query: QueryParamsDto<SiteSetting>,
	): Promise<{ count: number; items: SiteSetting[] }> {
		const result = await super.findAll(parentId, query);
		const enriched = await Promise.all(
			result.items.map((item) => this.enrichWithPresigned(item)),
		);
		return { count: result.count, items: enriched };
	}

	async findAllBySiteKey(
		key: string,
		query: QueryParamsDto<SiteSetting>,
	): Promise<{ count: number; items: SiteSetting[] }> {
		const result = await this.siteSettingRepository.findAllBySiteKey(
			key,
			query,
		);
		const enriched = await Promise.all(
			result.items.map((item) => this.enrichWithPresigned(item)),
		);
		return { count: result.count, items: enriched };
	}

	private async enrichWithPresigned(
		setting: SiteSetting,
	): Promise<SiteSetting> {
		if (setting.type === ESettingType.FILE && setting.metadata) {
			const { presigned } = await this.fileUploadService.getDownloadPresigned(
				setting.metadata,
			);
			return { ...setting, presigned };
		}
		return setting;
	}
}
