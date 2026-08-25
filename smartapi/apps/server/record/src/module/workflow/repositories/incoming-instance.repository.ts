import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import {
	Brackets,
	DataSource,
	EntityManager,
	FindOptionsWhere,
	In,
	IsNull,
	Not,
	Repository,
} from "typeorm";
import { InjectRepository, InjectDataSource } from "@nestjs/typeorm";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import {
	TCurrentTokenUser,
	TCurrentUser,
} from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	EIncomingWorkflowStatus,
	ERecordCCStatus,
} from "@/so/utils/enums/statuses/workflow-status.enum";
import {
	AttachSealAndAssignDto,
	ReAssignRecordDto,
	RespondTOIncomingInstanceDto,
} from "../dtos/recordbox.dto";
import {
	ERecordType,
	ERecordViewerType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { RecordQueryParamsDto } from "src/module/record/dtos/record-query.dto";
import { Record } from "@/so/entities/record/record/record.entity";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import { FindRecordRepository } from "src/module/record/repositories/find-record.repository";
import { applyPagination } from "@/so/utils/crud/deocrators/pagination-utils";
import { RecordCC } from "@/so/entities/record/record/record-cc.entity";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { RecordViewer } from "@/so/entities/record/record/record-viewer.entity";
import { safeSave } from "@/so/modules/mezgeb";
import axios from "axios";
import { FileUploadService } from "@/so/modules/minio/minio.service";

@Injectable()
export class IncomingInstanceRepository {
	constructor(
		@InjectRepository(IncomingInstance)
		private readonly incomingInstanceRepository: Repository<IncomingInstance>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
		private readonly findRecordRepository: FindRecordRepository,
		private readonly notificationEventService: NotificationEventService,
		private readonly fileUploadService: FileUploadService,
	) {}

	async getMyIncomingInstances(payload: {
		positionId: string;
		empPositionId: string;
		recordQuery: RecordQueryParamsDto;
		recordTypeKey?: ERecordType[];
		query: QueryParamsDto<IncomingInstance>;
		status?: EIncomingWorkflowStatus;
	}): Promise<{ count: number; items: IncomingInstance[] }> {
		const query = payload.query;

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};

		const [items, count] = await this.incomingInstanceRepository.findAndCount({
			where: [
				{
					assigneePositionId: payload.positionId,
					assigneeId: IsNull(),
					status: payload.status,
					record: {
						recordTypeKey: Array.isArray(payload.recordTypeKey)
							? payload.recordTypeKey.length
								? In(payload.recordTypeKey)
								: undefined
							: typeof payload.recordTypeKey === "string"
								? payload.recordTypeKey
								: undefined,
						content: {
							isCurrent: true,
						},
					},
				},
				{
					assigneePositionId: payload.positionId,
					assigneeId: payload.empPositionId,
					status: payload.status,
					record: {
						recordTypeKey: Array.isArray(payload.recordTypeKey)
							? payload.recordTypeKey.length
								? In(payload.recordTypeKey)
								: undefined
							: typeof payload.recordTypeKey === "string"
								? payload.recordTypeKey
								: undefined,
						content: {
							isCurrent: true,
						},
					},
				},
			],
			relations: {
				record: {
					content: true,
					initiator: {
						position: true,
						employee: true,
						unit: {
							organization: true,
						},
					},
				},
				assigneePosition: true,
			},
			select: {
				isRead: true,
				amharicCreatedAt: true,
				createdAt: true,
				repliedAt: true,
				amharicRepliedAt: true,
				respondedAt: true,
				amharicRespondedAt: true,
				reassignAt: true,
				amharicReassignedAt: true,
				status: true,
				id: true,
				comment: true,
				record: {
					id: true,
					initiationType: true,
					dispatchedDate: true,
					amharicDispatchedDate: true,
					recordTypeKey: true,
					letterNumber: true,
					metadata: true,
					initiator: {
						id: true,
						employee: {
							id: true,
							name: true,
						},
						position: {
							id: true,
							name: true,
						},
						unit: {
							id: true,
							name: true,
							organization: {
								id: true,
								name: true,
							},
						},
					},
					content: {
						id: true,
						subject: true,
					},
				},
				assigneePosition: {
					name: true,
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

	async getMyIncomingCCs(payload: {
		positionId: string;
		employeePositionId: string;
		recordTypeKey?: ERecordType[];
		query: QueryParamsDto<IncomingInstance>;
		hasSeen: boolean;
		user: TCurrentUser;
		recordQuery: RecordQueryParamsDto;
		// status?: EIncomingWorkflowStatus;
	}): Promise<{ count: number; items: Record[] }> {
		const qb = this.dataSource
			.getRepository(Record)
			.createQueryBuilder("record")
			.leftJoinAndSelect(
				"record.content",
				"content",
				"content.isCurrent = :isCurrent",
				{ isCurrent: true },
			)
			.leftJoinAndSelect("content.ccs", "ccs")
			.leftJoinAndSelect("ccs.seenByEmployeePosition", "seenByEmployeePosition")
			.leftJoinAndSelect("seenByEmployeePosition.employee", "employee")
			.leftJoinAndSelect("record.initiator", "initiator")
			.leftJoinAndSelect("record.initiatorPosition", "initiatorPosition")
			.leftJoinAndSelect("initiator.employee", "initiatorEmployee")
			.leftJoinAndSelect("initiator.position", "position")
			.leftJoinAndMapOne(
				"record.lastIncomingInstance",
				IncomingInstance,
				"incomingInstance",
				"incomingInstance.recordId = record.id AND incomingInstance.assigneeId = :employeePositionId",
				{ employeePositionId: payload.employeePositionId },
			)
			.leftJoinAndSelect("incomingInstance.assigner", "incomingAssigner")
			.leftJoinAndSelect("incomingAssigner.position", "assignerPosition")
			.leftJoinAndSelect("incomingAssigner.employee", "assignerEmployee");

		this.findRecordRepository.addCommonFilters(qb, payload.recordQuery);

		qb.select([
			"record.createdAt",
			"record.amharicCreatedAt",
			"record.referenceNumber",
			"record.initiationType",
			"record.id",
			"record.dispatchedDate",
			"record.amharicDispatchedDate",
			"record.recordTypeKey",
			"record.isLocked",
			"record.isSecured",
			"record.initiatedAs",
			"initiator.id",
			"initiatorEmployee.id",
			"initiatorEmployee.name",
			"initiatorPosition.id",
			"initiatorPosition.name",
			"content.id",
			"content.subject",
			"ccs.id",
			"ccs.hasSeen",
			"ccs.status",
			"ccs.seenAt",
			"ccs.isForYourReference",
			"seenByEmployeePosition.id",
			"employee.id",
			"employee.name",
			"position.id",
			"position.name",
			"incomingInstance.id",
			"incomingInstance.createdAt",
			"incomingInstance.status",
			"incomingInstance.isRead",
			"incomingInstance.comment",
			"incomingInstance.amharicCreatedAt",
			"incomingAssigner.id",
			"assignerPosition.id",
			"assignerPosition.name",
			"assignerEmployee.id",
			"assignerEmployee.name",
		]);

		const hasSeenCondition =
			payload.hasSeen === null || payload.hasSeen === undefined
				? ""
				: "AND ccs.hasSeen = :hasSeen";

		const params: any = {
			dispatchedStatus: RecordStatusLabel[ERecordStatus.DISPATCHED],
			approvedStatus: RecordStatusLabel[ERecordStatus.APPROVED],
			internalMemo: ERecordType.INTERNAL_MEMO,
			positionId: payload.positionId,
		};

		if (payload.hasSeen !== null && payload.hasSeen !== undefined) {
			params.hasSeen = payload.hasSeen;
		}

		qb.where(
			new Brackets((qb1) => {
				qb1
					.where(
						`record.statusKey = :dispatchedStatus
       AND ccs.positionId = :positionId
       AND ccs.employeePositionId IS NULL
       ${hasSeenCondition}`,
						{
							dispatchedStatus: RecordStatusLabel[ERecordStatus.DISPATCHED],
							positionId: payload.positionId,
							hasSeen: payload.hasSeen,
						},
					)
					.orWhere(
						`record.statusKey = :approvedStatus
       AND record.recordTypeKey = :internalMemo
       AND ccs.positionId = :positionId
       AND ccs.employeePositionId IS NULL
       ${hasSeenCondition}`,
						{
							approvedStatus: RecordStatusLabel[ERecordStatus.DISPATCHED],
							internalMemo: ERecordType.INTERNAL_MEMO,
							positionId: payload.positionId,
							hasSeen: payload.hasSeen,
						},
					);

				if (payload.employeePositionId) {
					qb1.orWhere(
						`record.statusKey = :approvedStatus2
			 AND record.recordTypeKey = :internalMemo2
			 AND ccs.employeePositionId = :employeePositionId
			 ${hasSeenCondition}`,
						{
							approvedStatus2: RecordStatusLabel[ERecordStatus.DISPATCHED],
							internalMemo2: ERecordType.INTERNAL_MEMO,
							employeePositionId: payload.employeePositionId,
							hasSeen: payload.hasSeen,
						},
					);

					qb1.orWhere(
						`record.statusKey = :dispatchedStatus2
			 AND ccs.employeePositionId = :employeePositionId
			 ${hasSeenCondition}`,
						{
							dispatchedStatus2: RecordStatusLabel[ERecordStatus.DISPATCHED],
							employeePositionId: payload.employeePositionId,
							hasSeen: payload.hasSeen,
						},
					);
				}
			}),
		);

		if (payload.user.employee?.position?.isDelegate) {
			if (payload.user.employee?.position?.delegationStartDate) {
				qb.andWhere("record.dispatchedDate >= :delegationStartDate", {
					delegationStartDate:
						payload.user.employee.position.delegationStartDate,
				});
			}
			if (payload.user.employee?.position?.delegationDeadline) {
				qb.andWhere("record.dispatchedDate <= :delegationEndDate", {
					delegationEndDate: payload.user.employee.position.delegationDeadline,
				});
			}
		}

		if (payload.recordQuery.isForYourReference) {
			qb.andWhere("ccs.isForYourReference = :isForYourReference", {
				isForYourReference: true,
			});
		} else {
			qb.andWhere("ccs.isForYourReference = :isForYourReference", {
				isForYourReference: false,
			});
		}

		applyPagination(qb, payload.query);

		const [items, count] = await qb.getManyAndCount();

		return {
			count,
			items,
		};
	}

	async getRecordCC(
		recordCCId: string,
		recordId: string,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		const recordCC = await manager.getRepository(RecordCC).findOne({
			where: {
				id: recordCCId,
				recordContent: {
					recordId,
				},
			},
			select: {
				id: true,
				positionId: true,
				employeePositionId: true,
			},
		});

		if (!recordCC) throw new BadRequestException("recordCC_not_found");

		if (
			recordCC.employeePositionId &&
			recordCC.employeePositionId !== user.employee.position.employeePositionId
		)
			throw new BadRequestException("record_not_cc'ed_to_user");

		if (
			!recordCC.employeePositionId &&
			recordCC.positionId !== user.employee.position.id
		)
			throw new BadRequestException("record_not_cc'ed_to_position");

		return recordCC;
	}

	async updateRecordCCStatus(
		recordCCId: string,
		status: ERecordCCStatus,
		manager: EntityManager,
	) {
		await manager
			.getRepository(RecordCC)
			.update({ id: recordCCId }, { status });
	}

	async reassignIncomingRecord(
		payload: ReAssignRecordDto,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		const incomingRepo = manager.getRepository(IncomingInstance);
		const recordRepo = manager.getRepository(Record);

		const instance = await this.getMyIncomingInstance(
			incomingRepo,
			user,
			payload.incomingInstanceId,
		);

		if (!instance) throw new BadRequestException("instance_not_found");

		if (instance.status === EIncomingWorkflowStatus.REJECTED) {
			throw new BadRequestException("instance_already_rejected");
		}

		if (instance.status === EIncomingWorkflowStatus.ACCEPTED) {
			await manager.getRepository(IncomingInstance).update(instance.id, {
				status: EIncomingWorkflowStatus.ACCPETED_AND_RE_ASSIGEND,
			});
		}

		if (instance.record.isLocked) {
			throw new BadRequestException("record_is_locked");
		}

		const employeePositions = await manager
			.getRepository(EmployeePosition)
			.find({
				where: {
					id: In(payload.positions.map((ep) => ep.employeePositionId)),
				},
				relations: {
					employee: true,
				},
				select: {
					id: true,
					positionId: true,
					employee: {
						id: true,
						userId: true,
					},
				},
			});

		const amharicCreatedAt = await formatEthiopianDateAmharic(
			new Date().getTime(),
		);

		await this.updateLatestFlag(incomingRepo, payload);

		const reAssignment = payload.positions.map((epI) => ({
			assignerId: user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId,
			delegateAssigneeId: user.employee.position.isDelegate
				? user.employee.position.employeePositionId
				: undefined,
			assignerPositionId: user.employee.position.id,
			assigneePositionId:
				employeePositions.find((ep) => ep.id === epI.employeePositionId)
					?.positionId ?? epI?.positionId,
			assigneeId: epI.employeePositionId,
			parentAssignmentId: instance.id,
			recordId: payload.recordId,
			comment: payload.comment,
			amharicCreatedAt,
			teeterId: payload.teeterId,
			isLatest: true,
			signatureId: payload.signatureId,
			isDelegated: user.employee.position.isDelegate,
			delagatorId: user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: undefined,
		}));

		const createdBox = incomingRepo.create(reAssignment);
		await Promise.all([
			safeSave(
				incomingRepo,
				{ id: payload.incomingInstanceId },
				{
					status:
						instance.status === EIncomingWorkflowStatus.DRAFT
							? EIncomingWorkflowStatus.ASSIGNED
							: EIncomingWorkflowStatus.RE_ASSIGNED,
					amharicReassignedAt: amharicCreatedAt,
					reassignAt: new Date(),
				},
			),
			safeSave(recordRepo, { id: payload.recordId }, { updatedAt: new Date() }),
			incomingRepo.insert(createdBox),
		]);
		const incomingInstances = await incomingRepo.find({
			where: {
				id: In(createdBox.map((box) => box.id)),
			},
			relations: {
				assignee: {
					employee: {
						user: true,
					},
				},
				assigneePosition: {
					employeePositions: {
						employee: {
							user: true,
						},
					},
				},
			},
		});
		return { ...instance.record, incomingInstances, employeePositions };
	}

	private async updateLatestFlag(
		incomingRepo: Repository<IncomingInstance>,
		payload: ReAssignRecordDto,
	) {
		const forPositions = payload.positions
			.map((ep) => ({
				posId: ep.positionId,
				employeePositionId: ep.employeePositionId,
			}))
			.filter((pos) => !!pos && !pos.employeePositionId)
			.map((pos) => pos.posId);

		const forEmployeePositions = payload.positions
			.map((ep) => ep.employeePositionId)
			.filter((ep) => !!ep);

		Logger.log(
			forEmployeePositions,
			forPositions,
			"forEmployeePositions, forPositions",
		);
		const whereConditions = [];
		if (forEmployeePositions.length > 0) {
			whereConditions.push({
				recordId: payload.recordId,
				assigneeId: In(forEmployeePositions),
				isLatest: true,
			});
		}
		if (forPositions.length > 0) {
			whereConditions.push({
				recordId: payload.recordId,
				assigneePositionId: In(forPositions),
				assigneeId: IsNull(),
				isLatest: true,
			});
		}

		Logger.log(whereConditions, "whereConditions");
		if (whereConditions.length === 0) {
			return;
		}

		const previousInstances = await incomingRepo.find({
			where: whereConditions,
			select: {
				id: true,
			},
		});

		Logger.log(previousInstances, "previousInstances");
		const previousIds = previousInstances.map((i) => i.id);
		if (previousIds.length === 0) {
			return;
		}

		await incomingRepo.update({ id: In(previousIds) }, { isLatest: false });
	}

	async addRecordViewerOnAssign(
		payload: ReAssignRecordDto,
		employeePositions: EmployeePosition[],
		manager: EntityManager,
	) {
		const recordViewersRepo = manager.getRepository(RecordViewer);
		const newViewers: Partial<RecordViewer>[] = payload.positions.map((p) => ({
			recordId: payload.recordId,
			type: ERecordViewerType.ASSIGNEE,
			userId:
				p.employeePositionId &&
				employeePositions.find((ep) => ep.id === p.employeePositionId)?.employee
					.userId,
			positionId: !p.employeePositionId ? p.positionId : undefined,
			viewedAt: null,
		}));

		const createdViewers = recordViewersRepo.create(newViewers);
		await recordViewersRepo.insert(createdViewers);
		return createdViewers;
	}

	async getRecordForNotification(
		recordId: string,
	): Promise<RecordContent | null> {
		return await this.dataSource.getRepository(RecordContent).findOne({
			where: { recordId, isCurrent: true },
			relations: {
				record: true,
			},
			select: {
				id: true,
				subject: true,
				record: {
					recordTypeKey: true,
				},
			},
		});
	}
	private async getMyIncomingInstance(
		incomingRepo: Repository<IncomingInstance>,
		user: TCurrentUser,
		incomingInstanceId: string,
	) {
		return await incomingRepo.findOne({
			where: [
				{
					assigneeId: user.employee.position.employeePositionId,
					assigneePositionId: user.employee.position.id,
					id: incomingInstanceId,
				},
				{
					assigneePositionId: user.employee.position.id,
					assigneeId: IsNull(),
					id: incomingInstanceId,
				},
			],
			relations: {
				record: {
					content: true,
				},
				assigner: {
					employee: {
						user: true,
					},
				},
			},
		});
	}

	async respondToIncomingInstance(
		payload: RespondTOIncomingInstanceDto,
		user: TCurrentUser,
		manager: EntityManager,
	): Promise<any> {
		const myInst = await this.getMyIncomingInstance(
			manager.getRepository(IncomingInstance),
			user,
			payload.incomingInstanceId,
		);

		if (!myInst) {
			throw new BadRequestException("instance_not_found");
		}

		if (myInst.status !== EIncomingWorkflowStatus.DRAFT) {
			throw new BadRequestException("instance_not_pending");
		}

		const amharicRespondedAt = await formatEthiopianDateAmharic(
			new Date().getTime(),
		);

		await safeSave(
			manager.getRepository(IncomingInstance),
			{ id: payload.incomingInstanceId },
			{
				status: payload.status,
				isRead: true,
				comment: payload.comment,
				respondedAt: new Date(),
				amharicRespondedAt,
			},
		);

		await this.notificationEventService.sendNotification(
			manager,
			ENotificationEventKey.RESPONSE_ASSIGN_RECORD,
			user.employee.unitId,
			{
				...myInst,
				status: payload.status,
				isRead: true,
				comment: payload.comment,
				responder: user,
			},
			user,
		);

		return myInst;
	}

	async getRecordStatusReport(recordId: string) {
		const instance = await this.incomingInstanceRepository
			.createQueryBuilder("i")
			.select("i.status", "status")
			.where("i.recordId = :recordId", { recordId })
			.addSelect("COUNT(*)", "count")
			.groupBy("i.status")
			.getRawMany();
		return instance;
	}

	async getChildInstances(
		incomingInstanceId: string,
		query: QueryParamsDto<IncomingInstance>,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};
		const instances = await this.incomingInstanceRepository.find({
			where: { parentAssignmentId: incomingInstanceId },
			relations: {
				assignee: {
					employee: true,
					position: true,
				},
				assigneePosition: true,
				assigner: {
					employee: true,
					delegator: {
						employee: true,
					},
					position: true,
				},
			},
			select: {
				id: true,
				assignerId: true,
				assigneePositionId: true,
				assigneeId: true,
				createdAt: true,
				amharicCreatedAt: true,
				parentAssignmentId: true,
				repliedAt: true,
				assigneePosition: {
					name: true,
					id: true,
				},
				assignee: {
					id: true,
					employee: {
						name: true,
						id: true,
					},
					position: {
						name: true,
						id: true,
					},
				},
				assigner: {
					id: true,
					employee: {
						name: true,
						id: true,
					},
					position: {
						name: true,
						id: true,
					},
				},
				delegateAssignee: {
					employee: {
						name: true,
						id: true,
					},
					position: {
						name: true,
						id: true,
					},
				},
			},
			...options,
		});
		return instances;
	}

	async getRootInstancesByRecordId(
		recordId: string,
		query: QueryParamsDto<IncomingInstance>,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};

		return await this.incomingInstanceRepository.find({
			where: {
				recordId,
				parentAssignmentId: IsNull(),
			},
			relations: {
				assigneePosition: true,
				assignee: {
					employee: true,
					position: true,
				},
				assigner: {
					employee: true,
					delegator: {
						employee: true,
					},
					position: true,
				},
				delegateAssignee: {
					employee: true,
					position: true,
				},
				delegator: {
					employee: true,
					position: true,
				},
				comments: {
					commentor: {
						employee: true,
					},
					delegateCommenter: {
						employee: true,
					},
				},
				signature: true,
				teeter: true,
			},
			select: {
				id: true,
				recordId: true,
				assignerId: true,
				assigneePositionId: true,
				assigneeId: true,
				parentAssignmentId: true,
				createdAt: true,
				amharicCreatedAt: true,
				repliedAt: true,
				amharicRepliedAt: true,
				respondedAt: true,
				amharicRespondedAt: true,
				reassignAt: true,
				amharicReassignedAt: true,
				status: true,
				assigneePosition: {
					id: true,
					name: true,
				},
				assignee: {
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
				assigner: {
					id: true,
					employee: {
						id: true,
						name: true,
					},
					delegator: {
						id: true,
						employee: {
							id: true,
							name: true,
						},
					},
					position: {
						id: true,
						name: true,
					},
				},
				delegateAssignee: {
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
				delegator: {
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
			...options,
		});
	}

	async getMovementSlip(recordId: string) {
		const instances = await this.incomingInstanceRepository.find({
			where: { recordId },
			relations: {
				assigneePosition: true,
				assigner: {
					employee: true,
					delegator: {
						employee: true,
					},
					position: true,
				},
				comments: {
					commentor: {
						employee: true,
					},
					delegateCommenter: {
						employee: true,
					},
				},
				assignee: {
					employee: true,
				},
				signature: true,
				teeter: true,
				delegator: true,
			},
			select: {
				id: true,
				assignerId: true,
				assigneePositionId: true,
				createdAt: true,
				amharicCreatedAt: true,
				parentAssignmentId: true,
				repliedAt: true,
				amharicRepliedAt: true,
				respondedAt: true,
				amharicRespondedAt: true,
				reassignAt: true,
				amharicReassignedAt: true,
				status: true,
				comment: true,
				assigneePosition: {
					id: true,
					name: true,
				},
				comments: {
					id: true,
					comment: true,
					createdAt: true,
					commentor: {
						id: true,
						employee: {
							id: true,
							name: true,
						},
					},
					delegateCommenter: {
						id: true,
						employee: {
							id: true,
							name: true,
						},
					},
				},
				assigner: {
					id: true,
					employee: {
						name: true,
						id: true,
					},
					delegator: {
						id: true,
						employee: {
							id: true,
							name: true,
						},
					},
					position: {
						name: true,
						id: true,
					},
				},
				assignee: {
					id: true,
					employee: {
						name: true,
						id: true,
					},
				},
			},
			order: { createdAt: "ASC" },
		});

		const instanceMap = new Map<string, any>();
		const roots: any[] = [];

		for (const instance of instances) {
			const node = { ...instance, children: [] };
			if (instance.teeter) {
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(
						instance.teeter.fileInfo,
					);
				node.teeter.fileInfo = info;
				node.teeter.presigned = presigned;
			}
			if (instance.signature) {
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(
						instance.signature.fileInfo,
					);
				node.signature.fileInfo = info;
				node.signature.presigned = presigned;
			}
			instanceMap.set(instance.id, node);
		}

		for (const instance of instances) {
			const node = instanceMap.get(instance.id);
			if (
				instance.parentAssignmentId &&
				instanceMap.has(instance.parentAssignmentId)
			) {
				instanceMap.get(instance.parentAssignmentId).children.push(node);
			} else {
				roots.push(node);
			}
		}

		return roots;
	}

	async findOneByIncomingInstance(id: string): Promise<Record> {
		return await this.findRecordRepository.findOneByIncomingInstance(id);
	}

	async getCCStatusCounts(user: TCurrentUser) {
		return await this.getCCStatusCountByPosition(user);
	}

	private async getCCStatusCountByPosition(user: TCurrentUser): Promise<any> {
		const qb = this.dataSource
			.getRepository(RecordContent)
			.createQueryBuilder("content")
			.select("ccs.isForYourReference", "isForYourReference")
			.addSelect("COUNT(*)", "count")
			.leftJoin("content.ccs", "ccs")
			.leftJoin("content.record", "record")
			.where("ccs.positionId = :positionId", {
				positionId: user.employee.position.id,
			})
			.andWhere("ccs.isForYourReference = :isForYourReference", {
				isForYourReference: false,
			});

		if (user.employee?.position?.isDelegate) {
			if (user.employee?.position?.delegationStartDate) {
				qb.andWhere("record.dispatchedDate >= :delegationStartDate", {
					delegationStartDate: user.employee.position.delegationStartDate,
				});
			}
			if (user.employee?.position?.delegationDeadline) {
				qb.andWhere("record.dispatchedDate <= :delegationEndDate", {
					delegationEndDate: user.employee.position.delegationDeadline,
				});
			}
		}

		const result = await qb.groupBy("ccs.isForYourReference").getRawMany();

		return result.reduce((acc, row) => {
			acc.ccCount = Number(row.count);
			return acc;
		}, {});
	}

	async getForYourReferenceCCStatusCounts(user: TCurrentUser) {
		return await this.getForYourReferenceCCStatusCountByPosition(user);
	}

	private async getForYourReferenceCCStatusCountByPosition(
		user: TCurrentUser,
	): Promise<any> {
		const qb = this.dataSource
			.getRepository(RecordContent)
			.createQueryBuilder("content")
			.select("ccs.isForYourReference", "isForYourReference")
			.addSelect("COUNT(*)", "count")
			.leftJoin("content.ccs", "ccs")
			.leftJoin("content.record", "record")
			.where("ccs.positionId = :positionId", {
				positionId: user.employee.position.id,
			})
			.andWhere("ccs.isForYourReference = :isForYourReference", {
				isForYourReference: true,
			});

		if (user.employee?.position?.isDelegate) {
			if (user.employee?.position?.delegationStartDate) {
				qb.andWhere("record.dispatchedDate >= :delegationStartDate", {
					delegationStartDate: user.employee.position.delegationStartDate,
				});
			}
			if (user.employee?.position?.delegationDeadline) {
				qb.andWhere("record.dispatchedDate <= :delegationEndDate", {
					delegationEndDate: user.employee.position.delegationDeadline,
				});
			}
		}

		const result = await qb.groupBy("ccs.isForYourReference").getRawMany();

		return result.reduce((acc, row) => {
			acc.forYourReferenceCount = Number(row.count);
			return acc;
		}, {});
	}
}
