import { Injectable } from "@nestjs/common";
import {
	Between,
	DataSource,
	EntityManager,
	ILike,
	LessThanOrEqual,
	MoreThanOrEqual,
	Repository,
} from "typeorm";
import { InjectRepository, InjectDataSource } from "@nestjs/typeorm";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { RecordQueryParamsDto } from "src/module/record/dtos/record-query.dto";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";

@Injectable()
export class OutgoingHistoryRepository {
	constructor(
		@InjectRepository(OutgoingHistory)
		private readonly outgoingHistoryRepository: Repository<OutgoingHistory>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {}

	async getMyApprovedRecords(
		employeePositionId: string,
		queryObj?: QueryParamsDto<OutgoingHistory>,
		action?: ERecordWorkflowAction,
		recordQuery?: RecordQueryParamsDto,
	) {
		const options = {
			...(queryObj?.skip !== undefined && { skip: queryObj.skip }),
			...(queryObj?.take !== undefined && { take: queryObj.take }),
			...{ order: queryObj.order },
		};
		const whereClause = [
			{
				employeePositionId,
				record: recordQuery?.referenceNumber
					? { referenceNumber: ILike(`%${recordQuery.referenceNumber}%`) }
					: undefined,
				recordContent: recordQuery?.subject
					? { subject: ILike(`%${recordQuery.subject}%`) }
					: undefined,
				action: action || undefined,
				createdAt:
					recordQuery?.fromCreatedAt && recordQuery?.toCreatedAt
						? Between(
								new Date(recordQuery.fromCreatedAt),
								new Date(recordQuery.toCreatedAt),
							)
						: recordQuery?.fromCreatedAt
							? MoreThanOrEqual(new Date(recordQuery.fromCreatedAt))
							: recordQuery?.toCreatedAt
								? LessThanOrEqual(new Date(recordQuery.toCreatedAt))
								: undefined,
			},
			{
				delegatorEmployeePositionId: employeePositionId,
				record: recordQuery?.referenceNumber
					? { referenceNumber: ILike(`%${recordQuery.referenceNumber}%`) }
					: undefined,
				recordContent: recordQuery?.subject
					? { subject: ILike(`%${recordQuery.subject}%`) }
					: undefined,
				action: action || undefined,
				createdAt:
					recordQuery?.fromCreatedAt && recordQuery?.toCreatedAt
						? Between(
								new Date(recordQuery.fromCreatedAt),
								new Date(recordQuery.toCreatedAt),
							)
						: recordQuery?.fromCreatedAt
							? MoreThanOrEqual(new Date(recordQuery.fromCreatedAt))
							: recordQuery?.toCreatedAt
								? LessThanOrEqual(new Date(recordQuery.toCreatedAt))
								: undefined,
			},
		];

		const [items, count] = await this.outgoingHistoryRepository.findAndCount({
			where: whereClause,
			relations: {
				employeePosition: {
					employee: true,
					position: true,
				},
				delegatedEmployeePosition: {
					employee: true,
					position: true,
				},
				recordContent: {
					receiverEmployees: {
						employeePosition: {
							employee: true,
							position: true,
						},
					},
					receiverPositions: {
						position: true,
					},
					record: {
						receivingUnits: {
							unit: true,
						},
					},
				},
			},
			select: {
				createdAt: true,
				id: true,
				employeePosition: {
					id: true,
					position: {
						id: true,
						name: true,
					},
					employee: {
						id: true,
						name: true,
					},
				},
				delegatedEmployeePosition: {
					id: true,
					position: {
						id: true,
						name: true,
					},
					employee: {
						id: true,
						name: true,
					},
				},
				action: true,
				version: true,
				comment: true,
				recordContent: {
					receiverEmployees: {
						id: true,
						employeePosition: {
							id: true,
							employee: {
								id: true,
								name: true,
							},
							position: {
								id: true,
								name: true,
							},
						},
					},
					receiverPositions: {
						position: {
							id: true,
							name: true,
						},
					},
					nonSmartOfficeReceivers: true,
					subject: true,
					recordId: true,
					record: {
						id: true,
						referenceNumber: true,
						recordTypeKey: true,
						receivingUnits: {
							id: true,
							unit: {
								id: true,
								name: true,
							},
						},
					},
					id: true,
				},
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async getRecordOutgoingHistory(payload: {
		recordId: string;
		queryObj?: QueryParamsDto<OutgoingHistory>;
		manager?: EntityManager;
	}) {
		const {
			skip = undefined,
			take = undefined,
			order = undefined,
		} = payload.queryObj || {};

		const manager = payload.manager || this.dataSource.manager;

		const [items, count] = await manager
			.getRepository(OutgoingHistory)
			.findAndCount({
				where: {
					recordId: payload.recordId,
				},
				relations: {
					employeePosition: {
						employee: true,
						position: true,
					},
					delegatedEmployeePosition: {
						employee: true,
						position: true,
					},
					recordContent: {
						receiverEmployees: {
							employeePosition: {
								employee: true,
								position: true,
							},
						},
						receiverPositions: {
							position: true,
						},
					},
				},
				select: {
					id: true,
					action: true,
					version: true,
					comment: true,
					createdAt: true,
					amharicCreatedAt: true,
					delegatedEmployeePosition: {
						id: true,
						position: {
							id: true,
							name: true,
						},
						employee: {
							id: true,
							name: true,
						},
					},
					employeePosition: {
						id: true,
						employee: {
							name: true,
							id: true,
						},
						position: {
							id: true,
							name: true,
						},
					},
					recordContent: {
						subject: true,
						recordId: true,
						id: true,
						nonSmartOfficeReceivers: true,
						receiverEmployees: {
							id: true,
							employeePosition: {
								id: true,
								employee: {
									id: true,
									name: true,
								},
								position: {
									id: true,
									name: true,
								},
							},
						},
					},
				},
				skip,
				take,
				order,
			});

		return {
			count,
			items,
		};
	}

	async createHistory(
		payload: {
			employeePositionId: string;
			delegatorEmployeePositionId?: string;
			recordContentId: string;
			action: ERecordWorkflowAction;
			comment?: string;
			version: number;
			recordId: string;
		},
		entityManager?: EntityManager,
	) {
		const manager = entityManager || this.dataSource.manager;

		const history = manager.getRepository(OutgoingHistory).create({
			employeePositionId:
				payload.delegatorEmployeePositionId ?? payload.employeePositionId,
			delegatorEmployeePositionId: payload.employeePositionId,
			recordContentId: payload.recordContentId,
			action: ERecordWorkflowAction.SEND_BACK_BY_RO,
			comment: payload.comment,
			version: payload.version,
			recordId: payload.recordId,
		});

		await manager.getRepository(OutgoingHistory).insert(history);
		return history;
	}

	async insertSkippedLevelHistory(
		manager: EntityManager,
		payload: {
			skippedPositionId: string;
			history: Partial<OutgoingHistory>;
			outgoingInstanceId: string;
			recordId: string;
		},
	) {
		await manager.getRepository(OutgoingHistory).insert({
			action: ERecordWorkflowAction.LEVEL_SKIPPED,
			amharicCreatedAt: payload.history.amharicCreatedAt,
			employeePositionId: null,
			positionId: payload.skippedPositionId,
			comment: "Level skipped (for information only)",
			isCurrent: true,
			recordContentId: payload.history.recordContentId,
			outgoingInstanceId: payload.outgoingInstanceId,
			isWithDelegation: false,
			recordId: payload.recordId,
			version: payload.history.version,
			amharicReviewStartDate: payload.history.amharicReviewStartDate,
			reviewStartDate: payload.history.reviewStartDate,
		});
	}
}
