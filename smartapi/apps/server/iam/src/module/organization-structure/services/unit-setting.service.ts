import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { UnitSetting } from "@/so/entities/iam/organization-structure/unit-setting.entity";
import { UnitSettingRepository } from "../repositories/unit-setting.repository";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ESettingType } from "@/so/utils/enums/iam/setting-type.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { CreateUnitSettingDto } from "../dtos/unit-setting.dto";

@Injectable()
export class UnitSettingService extends TExtraCrudService<UnitSetting> {
	private readonly logger = new Logger(UnitSettingService.name);

	constructor(
		private readonly unitSettingRepository: UnitSettingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly fileUploadService: FileUploadService,
	) {
		super(unitSettingRepository, rmsRMQClient);
	}

	async create(
		body: CreateUnitSettingDto,
		user: TCurrentUser,
	): Promise<UnitSetting | UnitSetting[]> {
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
	): Promise<UnitSetting> {
		if (body.type === ESettingType.FILE) {
			body.value = null;
			body.metadata = body.fileInfo;
		}
		return super.update(id, body, user);
	}

	async findOne(id: string): Promise<UnitSetting | null> {
		const setting = await super.findOne(id);
		if (!setting) return null;
		return this.enrichWithPresigned(setting);
	}

	async findAll(
		parentId: string,
		query: QueryParamsDto<UnitSetting>,
	): Promise<{ count: number; items: UnitSetting[] }> {
		const result = await super.findAll(parentId, query);
		const enriched = await Promise.all(
			result.items.map((item) => this.enrichWithPresigned(item)),
		);
		return { count: result.count, items: enriched };
	}

	private async enrichWithPresigned(
		setting: UnitSetting,
	): Promise<UnitSetting> {
		if (setting.type === ESettingType.FILE && setting.metadata) {
			const { presigned } = await this.fileUploadService.getDownloadPresigned(
				setting.metadata,
			);
			return { ...setting, presigned };
		}
		return setting;
	}
}
