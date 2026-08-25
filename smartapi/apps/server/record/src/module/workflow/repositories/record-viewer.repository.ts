import { Injectable } from "@nestjs/common";
import { DataSource, EntityManager } from "typeorm";
import { InjectDataSource } from "@nestjs/typeorm";
import { RecordViewer } from "@/so/entities/record/record/record-viewer.entity";
import { ERecordViewerType } from "@/so/utils/enums/statuses/record-type.enum";

@Injectable()
export class RecordViewerRepository {
	constructor(
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {}

	async includeApproverAsViewer(
		manager: EntityManager,
		currentStepId: string[],
		type: ERecordViewerType,
		recordId: string,
	) {
		const items = manager.getRepository(RecordViewer).create(
			currentStepId.map((stepId) => ({
				type,
				positionId: stepId,
				recordId: recordId,
			})),
		);

		await manager.getRepository(RecordViewer).insert(items);

		return items;
	}

	async includeUsersAndPositionsAsViewers(
		manager: EntityManager,
		userIds: string[],
		positionIds: string[],
		type: ERecordViewerType,
		recordId: string,
	) {
		const items: RecordViewer[] = [];

		for (const userId of userIds) {
			items.push(
				manager.getRepository(RecordViewer).create({
					type,
					userId: userId,
					recordId: recordId,
				}),
			);
		}
		for (const positionId of positionIds) {
			items.push(
				manager.getRepository(RecordViewer).create({
					type,
					positionId,
					recordId: recordId,
				}),
			);
		}

		const createdItems = manager.getRepository(RecordViewer).create(items);
		await manager.getRepository(RecordViewer).insert(createdItems);
		return createdItems;
	}
}
