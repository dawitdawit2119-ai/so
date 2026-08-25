import { BadRequestException, Injectable } from "@nestjs/common";
import {
	Between,
	DataSource,
	EntityManager,
	ILike,
	In,
	LessThanOrEqual,
	MoreThanOrEqual,
	Repository,
} from "typeorm";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { AssignRecordDto, RespondToRecordBoxDto } from "../dtos/recordbox.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { TransactionService } from "@/so/utils/services/transaction.service";
import {
	ERecordType,
	ERecordViewerType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { Record } from "@/so/entities/record/record/record.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { RecordQueryParamsDto } from "src/module/record/dtos/record-query.dto";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { EMailBoxRecordStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { ENonSmartOfficeRecordStatus } from "@/so/utils/enums/statuses/record-status.enum";
import { RecordViewerRepository } from "./record-viewer.repository";
import { safeSave } from "@/so/modules/mezgeb";

@Injectable()
export class RecordBoxRepository {
	constructor(
		@InjectDataSource()
		private readonly dataSource: DataSource,
		@InjectRepository(RecordBox)
		private readonly recordBoxRepository: Repository<RecordBox>,
		private readonly transactionService: TransactionService,
		private readonly recordViewerRepository: RecordViewerRepository,
	) {}

	async getRecordBoxSummary(
		unitId: string,
	): Promise<{ type: ERecordType; count: number }[]> {
		const result = await this.recordBoxRepository
			.createQueryBuilder("recordBox")
			.select("recordBox.recordType", "type")
			.addSelect("COUNT(recordBox.id)", "count")
			.where("recordBox.unitId = :unitId", { unitId })
			.groupBy("recordBox.recordType")
			.getRawMany();

		return result.map((r: { type: ERecordType; count: string }) => ({
			type: r.type,
			count: Number(r.count),
		}));
	}

	async getRecords(
		parentId: string,
		query: QueryParamsDto<RecordBox>,
		recordQuery: RecordQueryParamsDto,
	): Promise<{ count: number; items: RecordBox[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order ?? { createdAt: "DESC" } },
		};

		const where = {
			unitId: parentId,
			record: {
				referenceNumber: recordQuery?.referenceNumber
					? ILike(`%${recordQuery.referenceNumber}%`)
					: undefined,
				content: {
					isCurrent: true,
					subject: recordQuery?.subject
						? ILike(`%${recordQuery.subject}%`)
						: undefined,
				},
				recordTypeKey: In([ERecordType.NON_SMART_USER, ERecordType.EXTERNAL]),
			},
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
		};

		const [items, count] = await this.recordBoxRepository.findAndCount({
			where,
			relations: {
				record: {
					initiator: {
						employee: true,
						position: true,
						unit: true,
					},
					content: true,
				},
			},
			select: {
				createdAt: true,
				id: true,
				status: true,
				remark: true,
				receiverROStatus: true,
				recordType: true,
				amharicCreatedAt: true,
				record: {
					id: true,
					referenceNumber: true,
					letterNumber: true,
					recordTypeKey: true,
					metadata: true,
					dispatchedDate: true,
					amharicDispatchedDate: true,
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
						},
					},
					content: {
						id: true,
						subject: true,
					},
				},
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findOne(id: string): Promise<RecordBox | null> {
		return await this.recordBoxRepository.findOne({
			where: {
				id,
			},
		});
	}

	async findByRecordIdAndUnitId(
		recordId: string,
		unitId: string,
		query: QueryParamsDto<RecordBox>,
	): Promise<{ count: number; items: RecordBox[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order ?? { createdAt: "DESC" } },
		};

		const [items, count] = await this.recordBoxRepository.findAndCount({
			where: {
				recordId,
				unitId,
			},
			relations: {
				record: {
					content: true,
				},
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async respondToRecordBox(
		payload: RespondToRecordBoxDto,
		user: TCurrentUser,
	): Promise<RecordBox> {
		const saved = await safeSave(
			this.recordBoxRepository,
			{
				id: payload.recordBoxId,
				unitId: user.employee.unitId,
			},
			{
				receiverROStatus: payload.status,
				...(payload.remark !== undefined && { remark: payload.remark }),
			},
		);

		if (!saved) {
			throw new BadRequestException("record_box_not_found");
		}

		return Array.isArray(saved) ? saved[0] : saved;
	}

	async uploadOnMailBox(
		manager: EntityManager,
		payload: { recordId: string; unitIds: string[] },
	) {
		const mailRepo = manager.getRepository(RecordBox);
		const mailBoxItems = payload.unitIds.map((uId) => ({
			unitId: uId,
			recordId: payload.recordId,
			recordTypeKey: ERecordType.EXTERNAL,
		}));

		const createdItems = mailRepo.create(mailBoxItems);
		await mailRepo.insert(createdItems);
		return createdItems;
	}

	async assignRecord(
		payload: AssignRecordDto,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		const recordBox = await manager.getRepository(RecordBox).findOne({
			where: {
				id: payload.recordBoxId,
				unitId: user.employee.unitId,
				record: {
					content: {
						isCurrent: true,
					},
				},
			},
			relations: {
				record: {
					content: {
						receiverEmployees: {
							employeePosition: {
								employee: true,
							},
						},
						receiverPositions: true,
					},
				},
			},
		});

		if (!recordBox)
			throw new BadRequestException("record in record box not found");

		if (recordBox.record.isLocked) {
			throw new BadRequestException("record_is_locked");
		}

		const createdBox = await this.assignToDesignatedUsersBySender(
			recordBox.record,
			payload,
			manager,
			user,
		);

		await safeSave(
			manager.getRepository(RecordBox),
			{ id: recordBox.id },
			{
				status: EMailBoxRecordStatus.ASSIGNED,
			},
		);

		await safeSave(
			manager.getRepository(Record),
			{ id: recordBox.recordId },
			{
				nonSmartOfficeRecordStatus: ENonSmartOfficeRecordStatus.ASSIGNED,
				updatedAt: new Date(),
			},
		);

		return recordBox.record;
	}

	async assignToDesignatedUsersBySender(
		record: Record,
		payload: AssignRecordDto,
		manager: EntityManager,
		user: TCurrentUser,
	) {
		const incomingRepo = manager.getRepository(IncomingInstance);

		const assigneePositions =
			record.recordTypeKey === ERecordType.INTERNAL ||
			record.recordTypeKey === ERecordType.DIRECT ||
			record.recordTypeKey === ERecordType.INTERNAL_MEMO
				? record.content
						?.find((c) => c.isCurrent)
						?.receiverPositions.map((rp) => rp.positionId)
						.map((id) => id.toString())
				: payload.positionIds;

		const assigneeEmployees =
			record.recordTypeKey === ERecordType.INTERNAL ||
			record.recordTypeKey === ERecordType.INTERNAL_MEMO ||
			record.recordTypeKey === ERecordType.DIRECT
				? record.content
						?.find((c) => c.isCurrent)
						?.receiverEmployees.map((re) => re.employeePositionId)
						.map((id) => id.toString())
				: payload.employeePositionIds;

		const created = await this.createIncomingInstances(manager, user, {
			assigneeEmployees,
			assigneePositions,
			recordId: payload.recordId,
			comment: payload.comment,
			assignerId: record.initiatorId,
			assignerPositionId: record.initiatorPositionId,
		});

		const userIds = assigneeEmployees
			.map(
				(epId) =>
					created.empPosition.find((ep) => ep.id === epId)?.employee.userId,
			)
			.filter((id): id is string => !!id);

		await this.recordViewerRepository.includeUsersAndPositionsAsViewers(
			manager,
			userIds,
			assigneePositions,
			ERecordViewerType.RECEIVER,
			record.id,
		);

		return created;
	}

	async createIncomingInstances(
		manager: EntityManager,
		user: TCurrentUser,
		payload: {
			assigneeEmployees: string[];
			assigneePositions: string[];
			recordId: string;
			recordCCId?: string;
			comment?: string;
			assignerId: string;
			assignerPositionId: string;
		},
	) {
		const incomingRepo = manager.getRepository(IncomingInstance);

		const [empPosition, amharicCreatedAt] = await Promise.all([
			manager.getRepository(EmployeePosition).find({
				where: {
					id: In(payload.assigneeEmployees),
				},
				relations: {
					position: true,
					employee: true,
				},
				select: {
					id: true,
					position: {
						id: true,
					},
					employee: {
						id: true,
						name: true,
						userId: true,
					},
				},
			}),
			formatEthiopianDateAmharic(new Date().getTime()),
		]);

		const incomingInstances: Partial<IncomingInstance>[] =
			payload.assigneeEmployees.map((epI) => ({
				assignerId: payload.assignerId,
				assignerPositionId: payload.assignerPositionId,
				delegateAssigneeId: user.employee.position.isDelegate
					? user.employee.position.employeePositionId
					: undefined,
				assigneeId: epI,
				assigneePositionId: empPosition.find((p) => p.id === epI)?.position.id,
				recordId: payload.recordId,
				amharicCreatedAt,
				comment: payload.comment,
				recordCCId: payload.recordCCId,
			}));

		const incomingInstancePositions = payload.assigneePositions.map((pId) => ({
			assignerId: payload.assignerId,
			assignerPositionId: payload.assignerPositionId,
			delegateAssigneeId: user.employee.position.isDelegate
				? user.employee.position.employeePositionId
				: undefined,
			assigneePositionId: pId,
			recordId: payload.recordId,
			amharicCreatedAt,
			recordCCId: payload.recordCCId,
			comment: payload.comment,
		}));

		incomingInstances.push(...incomingInstancePositions);

		const createdIncomingInstances = incomingRepo.create(incomingInstances);
		await incomingRepo.insert(createdIncomingInstances);
		return { createdIncomingInstances, empPosition };
	}

	async getReceiversFromRecord(
		recordId: string,
		assignerUnitId: string,
		manager: EntityManager,
	): Promise<{ positionIds: string[]; employeePositionIds: string[] }> {
		const record = await manager.getRepository(Record).findOne({
			where: {
				id: recordId,
				content: { isCurrent: true },
			},
			relations: {
				content: {
					receiverPositions: {
						position: true,
					},
					receiverEmployees: {
						employeePosition: true,
					},
				},
			},
			select: {
				id: true,
				recordTypeKey: true,
				content: {
					id: true,
					isCurrent: true,
					receiverPositions: {
						id: true,
						positionId: true,
						position: {
							id: true,
							unitId: true,
						},
					},
					receiverEmployees: {
						id: true,
						employeePositionId: true,
						employeePosition: {
							id: true,
							unitId: true,
						},
					},
				},
			},
		});

		if (!record) throw new BadRequestException("record_not_found");

		if (record.recordTypeKey !== ERecordType.BRANCH)
			throw new BadRequestException("record_type_must_be_branch");

		const currentContent = record.content?.find((c) => c.isCurrent);
		const positionIds =
			currentContent?.receiverPositions
				?.filter((rp) => rp.position?.unitId === assignerUnitId)
				?.map((rp) => rp.positionId) ?? [];
		const employeePositionIds =
			currentContent?.receiverEmployees
				?.filter((re) => re.employeePosition?.unitId === assignerUnitId)
				?.map((re) => re.employeePositionId) ?? [];

		return { positionIds, employeePositionIds };
	}

	async addRecordViewersOnDispatch(record: Record, manager: EntityManager) {
		const viewerUsers = record.content?.[0]?.receiverEmployees?.map(
			(e) => e.employeePosition.employee.userId,
		);
		const viewerPositions = record.content?.[0]?.receiverPositions?.map(
			(p) => p.positionId,
		);

		const ccEmployees = record.content?.[0]?.ccs
			?.map((e) => e.employeePosition?.employee?.userId)
			.filter((id): id is string => !!id);

		const ccPositions = record.content?.[0]?.ccs
			?.map((c) => {
				if (!c.employeePositionId) return null;
				return c.positionId;
			})
			.filter((id): id is string => !!id);

		await this.recordViewerRepository.includeUsersAndPositionsAsViewers(
			manager,
			[...viewerUsers, ...(ccEmployees ?? [])],
			[...viewerPositions, ...ccPositions],
			ERecordViewerType.RECEIVER,
			record.id,
		);
	}
}
