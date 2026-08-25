import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { Goal } from "@/so/entities/chronicle/cms/goal.entity";
import { GoalRepository } from "../repositories/goal.repository";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { GoalParams } from "../dtos/goal.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class GoalService extends FileCrudService<Goal> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly goalRepository: GoalRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			goalRepository,
			EMinioBucket.CMS_FILES,
		);
	}

	async findAllGoalWithPresigned(
		query: QueryParamsDto<Goal>,
		goalParams: GoalParams,
		parentId?: string,
	): Promise<{
		count: number;
		items: (Goal & { fileInfo: MinioFileOptions; presigned: string })[];
	}> {
		const { count, items } = await this.goalRepository.findAllGoal(
			parentId,
			query,
			goalParams,
		);

		const itemsWithPresigned = await Promise.all(
			items.map(async (item) => {
				const fileInfo = item.fileInfo;
				if (!fileInfo) {
					return null;
				}
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(fileInfo);
				return { ...item, fileInfo: info, presigned };
			}),
		);
		return { count, items: itemsWithPresigned.filter(Boolean) };
	}
}
