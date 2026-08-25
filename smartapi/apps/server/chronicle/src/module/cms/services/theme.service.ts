import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { Theme } from "@/so/entities/chronicle/cms/theme.entity";
import { ThemeRepository } from "../repositories/theme.repository";
import { CreateThemeDto, ThemeParams } from "../dtos/theme.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EAuditAction } from "@/so/utils/dtos/audit.dto";
import { DataSource } from "typeorm";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";

@Injectable()
export class ThemeService extends FileCrudService<Theme> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly themeRepository: ThemeRepository,
		private readonly dataSource: DataSource,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			themeRepository,
			EMinioBucket.CMS_FILES,
		);
	}

	async findAllTheme(
		parentId: string,
		query: QueryParamsDto<Theme>,
		themeParams: ThemeParams,
	) {
		return await this.themeRepository.findAllTheme(
			parentId,
			query,
			themeParams,
		);
	}

	async findAllThemeWithPresigned(
		query: QueryParamsDto<Theme>,
		themeParams: ThemeParams,
		parentId?: string,
	): Promise<{
		count: number;
		items: (Theme & { fileInfo: MinioFileOptions; presigned: string })[];
		unit: Unit;
	}> {
		const unit = await this.dataSource.getRepository(Unit).findOne({
			where: {
				id: parentId,
			},
		});
		const { count, items } = await this.themeRepository.findAllTheme(
			parentId,
			query,
			themeParams,
		);

		const itemsWithPresigned = await Promise.all(
			items.map(async (item) => {
				const fileInfo = item.fileInfo;
				if (!fileInfo) {
					return { ...item, fileInfo: null, presigned: null };
				}
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(fileInfo);
				return { ...item, fileInfo: info, presigned };
			}),
		);
		return { count, items: itemsWithPresigned.filter(Boolean), unit: unit };
	}

	async createBulk(itemData: CreateThemeDto[], user: TCurrentUser) {
		const createObject = [];
		for (const data of itemData) {
			if (data.fileInfo) {
				super.validateFileInfo(data.fileInfo);
				let fileInfo = { fileInfo: data.fileInfo, presigned: null };
				if (!data.fileInfo.bucket) {
					fileInfo = await this.fileUploadService.getUploadPresigned(
						data.fileInfo,
						this.bucket,
					);
				}
				createObject.push({
					...data,
					fileInfo: fileInfo.fileInfo,
					presigned: fileInfo.presigned,
				});
			} else {
				createObject.push({ ...data });
			}
		}

		const result = await this.themeRepository.createBulk(createObject);

		this.emitAuditEntries(
			result.map((data) => ({
				action: EAuditAction.UPDATE,
				modelName: this.themeRepository.getModelName(),
				modelId: data.id,
				userId: user?.id,
				user: {
					id: user?.id,
					email: user?.email,
					name: user?.name,
					position: user?.employee?.position?.name,
					employeePositionId: user?.employee?.position?.employeePositionId,
					userType: user?.userType,
					phone: user?.phoneNumber,
				},
			})),
		);
		const resultWithPresigned = result.map((item, index) => ({
			...item,
			presigned: createObject[index].presigned,
		}));

		return resultWithPresigned;
	}
}
