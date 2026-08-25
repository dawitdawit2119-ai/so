import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { SystemSetting } from "@/so/entities/iam/system-setting/system-setting.entity";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { SystemSettingRepository } from "../repositories/system-setting.repository";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { ESettingType } from "@/so/utils/enums/iam/setting-type.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { CreateSystemSettingDto } from "../dtos/system-setting.dto";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";

@Injectable()
export class SystemSettingService extends TEntityCrudService<SystemSetting> {
	constructor(
		private readonly systemSettingRepository: SystemSettingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly fileUploadService: FileUploadService,
	) {
		super(systemSettingRepository, rmsRMQClient);
	}

	async getFileUploadKey(options: MinioFileOptions) {
		return await this.fileUploadService.getFileUploadKey(
			options,
			EMinioBucket.SYSTEM_SETTINGS,
		);
	}

	async bulkCreate(
		body: CreateSystemSettingDto[],
		user: TCurrentUser,
	): Promise<SystemSetting[]> {
		const prepared = body.map((item) => {
			if (item.type === ESettingType.FILE) {
				item.value = null;
				item.metadata = item.fileInfo;
			}
			return item;
		});
		return this.systemSettingRepository.bulkCreate(prepared);
	}

	async create(
		body: any,
		user: TCurrentUser,
	): Promise<SystemSetting | SystemSetting[]> {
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
	): Promise<SystemSetting> {
		if (body.type === ESettingType.FILE) {
			body.value = null;
			body.metadata = body.fileInfo;
		}
		return super.update(id, body, user);
	}

	async findOne(id: string): Promise<SystemSetting | null> {
		const setting = await super.findOne(id);
		if (!setting) return null;
		return this.enrichWithPresigned(setting);
	}

	async findOneByKey(key: string): Promise<SystemSetting | null> {
		const setting = await this.systemSettingRepository.findOneByKey(key);
		if (!setting) return null;
		return this.enrichWithPresigned(setting);
	}

	async findAll(
		query: QueryParamsDto<SystemSetting>,
	): Promise<{ count: number; items: SystemSetting[] }> {
		const result = await super.findAll(query);
		const enriched = await Promise.all(
			result.items.map((item) => this.enrichWithPresigned(item)),
		);
		return { count: result.count, items: enriched };
	}

	private async enrichWithPresigned(
		setting: SystemSetting,
	): Promise<SystemSetting> {
		if (setting.type === ESettingType.FILE && setting.metadata) {
			const { presigned } = await this.fileUploadService.getDownloadPresigned(
				setting.metadata,
			);
			return { ...setting, presigned };
		}
		return setting;
	}
}
