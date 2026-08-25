import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import {
	Between,
	Brackets,
	DataSource,
	EntityManager,
	FindOptionsWhere,
	ILike,
	In,
	IsNull,
	LessThanOrEqual,
	MoreThanOrEqual,
	Repository,
	SelectQueryBuilder,
} from "typeorm";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { canUserActAsRecordInitiator } from "@/so/helpers/can-user-act-as-record-initiator.helper";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { Record } from "@/so/entities/record/record/record.entity";
import { TemplateConfigSnapshotPayload } from "@/so/entities/record/template/template_config_snapshot.entity";
import { RecordCollaborator } from "@/so/entities/record/record/record-collaborator.entity";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import {
	RecordStatusLabel,
	ERecordStatus,
	ENonSmartOfficeRecordStatus,
} from "@/so/utils/enums/statuses/record-status.enum";
import {
	EPReferredLanguage,
	ERecordCC,
	ERecordInitiation,
	ERecordInitiatorRole,
	ERecordReceiverType,
	ERecordSequenceType,
	ERecordType,
	ERecordViewerType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { ESignStatus } from "@/so/utils/enums/statuses/sign-status.enum";
import {
	CreateRecordDto,
	UploadNonSmartOfficeRecordDto,
	UploadRRecordStatusDto,
	UploadSelfNonSmartOfficeRecordDto,
} from "../dtos/record.dto";
import { CcPositionTypeHelper } from "../../../utils/cc-position-type.helper";
import { RecordReceiverEmployee } from "@/so/entities/record/record/record-receiver-employee.entity";
import { RecordReceiverPosition } from "@/so/entities/record/record/record-receiver-position.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { RecordReceivingUnit } from "@/so/entities/record/record/record-receiving-unit.entity";
import { User } from "@/so/entities/iam/user/user.entity";
import { RecordCC } from "@/so/entities/record/record/record-cc.entity";
import { UploadFileStatusDto } from "@/so/utils/crud/dtos/param.dto";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import {
	EIncomingWorkflowStatus,
	EMailBoxRecordStatus,
	EOutgoingWorkflowStatus,
} from "@/so/utils/enums/statuses/workflow-status.enum";
import {
	DraftNonSmartRecordQueryParamsDto,
	RecordQueryParamsDto,
} from "../dtos/record-query.dto";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { TRecordMetadata } from "@/so/utils/types/record/record-metadata.type";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { EDefaultRecordTag } from "@/so/utils/enums/statuses/record-tag.enum";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { EEmployeePositionStatus } from "@/so/utils/enums/statuses/employee-position-status.enum";
import { Session } from "@/so/entities/iam/user/session.entity";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { applyPagination } from "@/so/utils/crud/deocrators/pagination-utils";
import { FindRecordRepository } from "./find-record.repository";
import { UpdateResult } from "typeorm";
import { RecordTagRecord } from "@/so/entities/record/record/record-record-tag.entity";
import { RecordViewer } from "@/so/entities/record/record/record-viewer.entity";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { generateReferenceNumber } from "src/utils/reference-number";
import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { safeSave } from "@/so/modules/mezgeb";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { RecordNonSmartReceiver } from "@/so/entities/record/record/record-non-smart-receiver.entity";
import { RecordSignature } from "@/so/entities/record/record/record-signature.entity";
import { RecordStamp } from "@/so/entities/record/record/record-stamp.entity";
import { getRecordForNotificationSql } from "./sql/get-record-for-notification.sql";
import { RecordSuffix } from "@/so/entities/record/record/record-suffix.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { extractSourceDocumentIdFromFileInfo } from "src/utils/record-attachment-dms.helper";
import { CreateRecordAttachmentDto } from "../dtos/record-attachement.dtp";
import { ERecordWorkflowKind } from "@/so/utils/enums/statuses/request-form.enum";

@Injectable()
export class RecordRepository extends TEntityCrudRepository<Record> {
	constructor(
		@InjectRepository(Record)
		private readonly recordRepository: Repository<Record>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
		private readonly findRecordRepository: FindRecordRepository,
		private readonly ccPositionTypeHelper: CcPositionTypeHelper,
	) {
		super(recordRepository);
	}

	async findRecord(id: string): Promise<Record> {
		return await this.recordRepository.findOne({
			where: {
				id,
				content: { isCurrent: true },
			},
			relations: {
				content: true,
			},
		});
	}

	async getUnitConfigurationForRecord(
		unitId: string,
		manager?: EntityManager,
	): Promise<UnitConfiguration> {
		const repo = manager
			? manager.getRepository(UnitConfiguration)
			: this.dataSource.getRepository(UnitConfiguration);
		return repo.findOne({ where: { unitId } });
	}

	private async resolveCustomReferenceNumber(
		itemData: CreateRecordDto,
		user: TCurrentUser,
		manager: EntityManager,
	): Promise<{
		referenceNumber: string | null;
		isCustomReferenceNumber: boolean;
	}> {
		const unitConf = await manager.getRepository(UnitConfiguration).findOne({
			where: { unitId: user.employee.unitId },
			select: { canAssignCustomReferenceNumber: true },
		});

		const trimmed = itemData.referenceNumber?.trim();
		if (trimmed) {
			if (!unitConf?.canAssignCustomReferenceNumber) {
				throw new BadRequestException("custom_reference_number_not_allowed");
			}
			return { referenceNumber: trimmed, isCustomReferenceNumber: true };
		}

		return { referenceNumber: null, isCustomReferenceNumber: false };
	}

	async findOne(id: string, manager?: EntityManager): Promise<Record> {
		const repo = manager
			? manager.getRepository<Record>(Record)
			: this.recordRepository;
		return await repo.findOne({
			where: {
				id,
			},
			relations: {
				initiator: {
					employee: true,
					position: true,
					unit: true,
				},
				delegateInitiator: {
					employee: true,
					position: true,
					unit: true,
				},
				content: {
					receiverEmployees: {
						employeePosition: {
							position: true,
							employee: true,
						},
					},
					nonSmartReceivers: true,
					footer: true,
					header: true,
					receiverPositions: {
						position: true,
					},
					recordTagRecords: {
						recordTag: true,
					},
					ccs: {
						employeePosition: {
							employee: true,
						},
						position: true,
						unit: true,
					},
					recordAttachments: true,
					seal: true,
				},
				collaborators: {
					employeePosition: {
						employee: true,
						position: true,
					},
				},
				recordReplies: {
					employeePosition: { employee: true, position: true },
					delegatedEmployeePosition: { employee: true, position: true },
					position: true,
				},
				receivingUnits: {
					unit: true,
				},
			},
			order: {
				recordReplies: {
					createdAt: "ASC",
				},
			},
		});
	}

	async findRecordWithCC(id: string): Promise<Record> {
		const rec = await this.recordRepository.findOne({
			where: {
				id,
				content: { isCurrent: true },
			},
			relations: {
				content: {
					ccs: true,
				},
			},
			select: {
				id: true,
				statusKey: true,
				recordPrefixId: true,
				content: {
					id: true,
					amharicCreatedAt: true,
					ccs: {
						id: true,
						employeePositionId: true,
						positionId: true,
						isForYourReference: true,
					},
				},
			},
		});

		return rec;
	}

	async getRecordForCollaboratorNotification(recordId: string) {
		const record = await this.recordRepository.findOne({
			where: { id: recordId },
			relations: {
				initiator: {
					employee: {
						user: true,
					},
				},
				initiatorPosition: true,
				collaborators: {
					user: true,
				},
				content: true,
			},
		});
		return record;
	}

	async getRecordForNotification(recordId: string, manager: EntityManager) {
		const rows = await manager.query(getRecordForNotificationSql(), [recordId]);
		return rows[0] ?? null;
	}

	async updateWithManager(id: string, itemData: any, manager: EntityManager) {
		return await safeSave(
			manager.getRepository(Record),
			{
				id,
			},
			itemData,
		);
	}

	async findOneWithOutgoingInstances(
		manager: EntityManager,
		id: string,
		currentPositionId: string,
	): Promise<Record> {
		const record = await manager.getRepository(Record).findOne({
			where: {
				id,
				content: {
					isCurrent: true,
				},
				outgoingInstances: {
					isCurrent: true,
				},
			},
			relations: {
				outgoingInstances: true,
				content: {
					receiverEmployees: {
						employeePosition: {
							employee: true,
							position: true,
						},
					},
					ccs: {
						employeePosition: {
							employee: true,
						},
					},
					receiverPositions: true,
				},
			},
			select: {
				id: true,
				unitId: true,
				recordTypeKey: true,
				workflowKind: true,
				status: true,
				recordPrefixId: true,
				preferredLanguage: true,
				referenceNumber: true,
				initiatorId: true,
				initiatorPositionId: true,
				isCustomReferenceNumber: true,
				metadata: true,
				isSecured: true,
				content: {
					id: true,
					version: true,
					isCurrent: true,
					subject: true,
					ccs: {
						id: true,
						employeePositionId: true,
						positionId: true,
						employeePosition: {
							id: true,
							employee: {
								id: true,
								userId: true,
							},
						},
					},
					receiverEmployees: {
						employeePositionId: true,
						employeePosition: {
							id: true,
							employee: {
								id: true,
								userId: true,
							},
							positionId: true,
						},
						id: true,
					},
					receiverPositions: {
						id: true,
						positionId: true,
					},
				},
				outgoingInstances: {
					id: true,
					status: true,
					currentStepId: true,
				},
			},
		});

		if (!record) {
			throw new BadRequestException(
				"record_with_active_instances_and_content_not_found",
			);
		}

		if (
			record?.outgoingInstances?.[0]?.currentStepId &&
			record?.outgoingInstances?.[0]?.currentStepId !== currentPositionId
		) {
			throw new BadRequestException(
				"user_not_in_current_position_to_take_action",
			);
		}

		return record;
	}

	async uploadNonSmartOfficeRecord(
		payload: UploadNonSmartOfficeRecordDto,
		referenceNumber: string,
		user: TCurrentUser,
		transactionManager?: EntityManager,
	) {
		const now = new Date();
		const manager = transactionManager ?? this.dataSource.manager;

		const record = manager.getRepository(Record).create({
			id: payload?.id ?? undefined,
			initiatorId: user?.employee?.position?.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId,
			delegateInitiatorId: user?.employee?.position?.isDelegate
				? user.employee.position.employeePositionId
				: null,
			createdAt: payload.createdAt ?? undefined,
			amharicCreatedAt:
				payload?.amharicCreatedAt ??
				(await formatEthiopianDateAmharic(now.getTime())),

			content: [
				{
					isCurrent: true,
					version: 1,
					subject: payload.subject,
					receiverEmployees: payload?.receiverEmployeePositions.map((epId) => ({
						employeePositionId: epId,
					})),
					receiverPositions: payload?.receiverPositions.map((pId) => ({
						positionId: pId,
					})),
					recordAttachments: payload?.attachments?.map((a) =>
						manager
							.getRepository(RecordAttachment)
							.create({ ...a, uploadedSuccessfully: true }),
					),
				},
			],
			recordViewers: [
				{
					positionId: user.employee.position.id,
					type: ERecordViewerType.INITIATOR,
					viewedAt: new Date(),
				},
			],
			letterNumber: payload.letterNumber,
			metadata: {
				organizationName: payload.organizationName,
				deliveredBy: payload.deliveredBy
					? {
							am: payload.preferredLanguage === "am" ? payload.deliveredBy : "",
							en: payload.preferredLanguage === "en" ? payload.deliveredBy : "",
						}
					: undefined,
				uploadedBy: user.employee.name,
			} as TRecordMetadata,
			preferredLanguage: payload.preferredLanguage,
			receivingUnits: [
				{
					unitId: user.employee.unitId,
				},
			],
			recordBoxes: [
				// {
				// 	recordTypeKey: ERecordType.NON_SMART_USER,
				// 	status: EMailBoxRecordStatus.DRAFT,
				// 	unitId: user.employee.unitId,
				// },
			],
			incomingInstances: [
				// {
				// 	assigneePositionId: user.employee.position.id,
				// 	assigneeId: user.employee.position.employeePositionId,
				// 	assignerId: user.employee.position.employeePositionId,
				// 	status: EIncomingWorkflowStatus.DRAFT,
				// },
			],
			initiationType: ERecordInitiation.SELF,
			statusKey: RecordStatusLabel[ERecordStatus.DRAFT],
			referenceNumber,
			fileInfo: payload.fileInfo,
			isUploadCompleted: false,
			isFinalLookGenerated: true,
			recordTypeKey: ERecordType.NON_SMART_USER,
			unitId: user.employee.unitId,
			letterName: payload.letterName,
			nonSmartOfficeRecordStatus: ENonSmartOfficeRecordStatus.NOT_ASSIGNED,
		});

		await manager.getRepository(Record).save(record);
		return record;
	}

	async getNonSmartOfficeRec(
		recordId: string,
		user: TCurrentUser,
		transactionManager?: EntityManager,
	) {
		const manager = transactionManager ?? this.dataSource.manager;
		const record = await manager.getRepository(Record).findOne({
			where: {
				id: recordId,
				recordTypeKey: ERecordType.NON_SMART_USER,
			},
			relations: {
				content: true,
				recordBoxes: true,
			},
			select: {
				id: true,
				unitId: true,
				userId: true,
				referenceNumber: true,
				createdAt: true,
				amharicCreatedAt: true,
				content: {
					id: true,
					isCurrent: true,
				},
				recordBoxes: {
					id: true,
				},
				recordPrefix: true,
			},
		});

		if (!record)
			throw new BadRequestException("non_smart_office_record_not_found");

		if (record.unitId && record.unitId !== user.employee.unitId) {
			throw new BadRequestException(
				"non_smart_office_record_not_initiated_by_user",
			);
		}

		if (record.userId && record.userId !== user.id) {
			throw new BadRequestException(
				"non_smart_office_record_not_initiated_by_user",
			);
		}

		return record;

		// await this.uploadSelfNonSmartOfficeRecord(payload, user);
	}

	async deleteRecord(recordId: string, manager: EntityManager) {
		await manager.getRepository(Record).delete(recordId);
	}

	async getDelegationRecordWithRecordBox(
		recordId: string,
		manager: EntityManager,
	) {
		const record = await manager.getRepository(Record).findOne({
			where: {
				id: recordId,
			},
			relations: {
				recordBoxes: true,
			},
			select: {
				isDelegation: true,
				id: true,
				recordBoxes: {
					id: true,
					status: true,
					createdAt: true,
				},
			},
		});

		return record;
	}

	async deleteRecordByIdForDelegationRollback(
		recordId: string,
		manager: EntityManager,
	) {
		await manager.getRepository(OutgoingHistory).delete({ recordId });
		await manager.getRepository(OutgoingInstance).delete({ recordId });
		await manager.getRepository(RecordBox).delete({ recordId });
		await manager.getRepository(RecordViewer).delete({ recordId });
		await manager.getRepository(Record).delete(recordId);
	}

	async uploadSelfNonSmartOfficeRecord(
		payload: UploadSelfNonSmartOfficeRecordDto,
		user: TCurrentUser,
		transactionManager?: EntityManager,
		recordPrefix?: RecordPrefix,
	) {
		const manager = transactionManager ?? this.dataSource.manager;

		const unitMetadata = await this.findUnitPrefix(payload.unitIds[0], manager);

		if (!unitMetadata?.configuration?.externalReferenceNumberPrefix) {
			throw new BadRequestException(
				"unit_external_reference_number_prefix_not_configured",
			);
		}

		const referenceNumber = await generateReferenceNumber(
			unitMetadata.configuration.externalReferenceNumberPrefix,
			unitMetadata.id,
			manager,
			ERecordSequenceType.EXTERNAL,
			recordPrefix?.id,
			payload.preferredLanguage,
			unitMetadata.configuration.referenceNumberCountFirst,
		);

		const now = new Date();
		const record = manager.getRepository(Record).create({
			id: payload?.id ?? undefined,
			createdAt: payload.createdAt ?? undefined,
			amharicCreatedAt:
				payload?.amharicCreatedAt ??
				(await formatEthiopianDateAmharic(now.getTime())),
			metadata: {
				organizationName: {
					am: user.name.am ?? "",
					en: user.name.en ?? "",
				},
				deliveredBy: {
					am: user.name.am ?? "",
					en: user.name.en ?? "",
				},
			} as TRecordMetadata,
			preferredLanguage: payload.preferredLanguage,
			letterNumber: payload.letterNumber,
			content: [
				{
					isCurrent: true,
					version: 1,
					subject: payload.subject,
				},
			],
			receivingUnits: payload.unitIds.map((unitId) => ({
				unitId,
			})),
			recordBoxes: [
				// {
				// 	recordTypeKey: ERecordType.NON_SMART_USER,
				// 	status: EMailBoxRecordStatus.DRAFT,
				// 	unitId: payload.unitId,
				// },
			],
			recordViewers: [
				{
					userId: user.id,
					type: ERecordViewerType.INITIATOR,
					viewedAt: new Date(),
				},
			],
			initiationType: ERecordInitiation.SELF,
			statusKey: RecordStatusLabel[ERecordStatus.DISPATCHED],
			fileInfo: payload.fileInfo,
			userId: user.id,
			isUploadCompleted: false,
			recordTypeKey: ERecordType.EXTERNAL_NON_SMART_USER,
			isFinalLookGenerated: true,
			nonSmartOfficeRecordStatus: ENonSmartOfficeRecordStatus.NOT_ASSIGNED,
			referenceNumber,
			// dispatchedDate: now,
			// amharicDispatchedDate: await formatEthiopianDateAmharic(now.getTime()),
		});

		await manager.getRepository(Record).save(record);
		return record;
	}

	async generateFormattedEthiopianHoursForDates(
		dateStrings: Date[],
	): Promise<string[]> {
		const result: string[] = [];

		for (const dateStr of dateStrings) {
			const baseDate = new Date(dateStr); // e.g., "2025-08-08"

			for (let hour = 0; hour < 24; hour++) {
				const hourlyDate = new Date(
					baseDate.getFullYear(),
					baseDate.getMonth(),
					baseDate.getDate(),
					hour,
				);
				const formatted = await formatEthiopianDateAmharic(
					hourlyDate.getTime(),
				);
				result.push(formatted);
			}
		}

		return result;
	}

	async getMyNonSmartOfficeRecords(
		user: TCurrentUser,
		query: QueryParamsDto<Record>,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await applyPagination(
			this.dataSource
				.getRepository(Record)
				.createQueryBuilder("record")
				.leftJoinAndSelect("record.receivingUnits", "receivingUnits")
				.leftJoinAndSelect("receivingUnits.unit", "unit")
				.leftJoinAndSelect("record.content", "content")
				.leftJoinAndSelect("content.recordAttachments", "recordAttachments")
				.leftJoinAndMapMany(
					"record.replies",
					"record.replies",
					"replies",
					"record.statusKey = :dispatchedStatus",
					{ dispatchedStatus: ERecordStatus.DISPATCHED },
				)
				.where("record.userId = :userId", { userId: user.id })
				.andWhere("record.recordTypeKey = :recordType", {
					recordType: ERecordType.EXTERNAL_NON_SMART_USER,
				})
				.select([
					"record.id",
					"record.statusKey",
					"record.initiationType",
					"record.referenceNumber",
					"record.dispatchedDate",
					"record.amharicDispatchedDate",
					"record.letterNumber",
					"record.fileInfo",
					"record.createdAt",
					"record.amharicCreatedAt",
					"replies.id",
					"record.isDelegation",
					"replies.dispatchedDate",
					"replies.amharicDispatchedDate",
					"replies.referenceNumber",
					"receivingUnits.id",
					"unit.id",
					"unit.name",
					"content.id",
					"content.subject",
					"recordAttachments.id",
					"recordAttachments.fileInfo",
				]),
			query,
		).getManyAndCount();

		return {
			items,
			count,
		};
	}

	public addOrganizationFilters(
		queryBuilder: SelectQueryBuilder<any>,
		recordQuery: DraftNonSmartRecordQueryParamsDto,
	) {
		if (recordQuery?.sendingOrganization) {
			queryBuilder.andWhere(
				new Brackets((qb) => {
					qb.where(
						`"record"."metadata"->'organizationName'->>'am' ILIKE :sendingOrganization`,
						{
							sendingOrganization: `%${recordQuery.sendingOrganization}%`,
						},
					).orWhere(
						`"record"."metadata"->'organizationName'->>'en' ILIKE :sendingOrganization`,
						{
							sendingOrganization: `%${recordQuery.sendingOrganization}%`,
						},
					);
				}),
			);
		}

		return queryBuilder;
	}

	async getNonSmartOfficeRecords(
		user: TCurrentUser,
		query: QueryParamsDto<Record>,
		recordQuery: DraftNonSmartRecordQueryParamsDto,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};
		const queryBuilder = this.dataSource
			.getRepository(Record)
			.createQueryBuilder("record")
			.leftJoinAndSelect("record.receivingUnits", "receivingUnits")
			.leftJoinAndSelect("receivingUnits.unit", "unit")
			.leftJoinAndSelect("record.content", "content")
			.leftJoin("content.nonSmartReceivers", "nonSmartReceivers")
			.leftJoinAndSelect("content.recordAttachments", "recordAttachments")
			.leftJoinAndSelect("record.recordBoxes", "rb")
			.leftJoinAndMapMany(
				"record.replies",
				"record.replies",
				"replies",
				"record.statusKey = :dispatchedStatus",
				{ dispatchedStatus: ERecordStatus.DISPATCHED },
			)
			.where(
				new Brackets((qb) => {
					qb.where("record.unitId = :unitId", {
						unitId: user.employee.unitId,
					}).orWhere("unit.id = :unitId", { unitId: user.employee.unitId });
				}),
			);

		if (recordQuery.nonSmartOfficeRecordStatus) {
			queryBuilder.andWhere(
				"record.nonSmartOfficeRecordStatus = :nonSmartRecordOfficeRecordStatus",
				{
					nonSmartRecordOfficeRecordStatus:
						recordQuery.nonSmartOfficeRecordStatus,
				},
			);
		}
		this.findRecordRepository.addCommonFilters(queryBuilder, recordQuery);
		this.findRecordRepository.addReceiverFilters(queryBuilder, recordQuery);
		this.addOrganizationFilters(queryBuilder, recordQuery);
		const [items, count] = await applyPagination(
			queryBuilder.select([
				"record.id",
				"record.statusKey",
				"record.initiationType",
				"record.referenceNumber",
				"record.dispatchedDate",
				"record.amharicDispatchedDate",
				"record.letterNumber",
				"record.fileInfo",
				"record.metadata",
				"record.createdAt",
				"record.isLocked",
				"record.isSecured",
				"record.amharicCreatedAt",
				"record.letterName",
				"record.nonSmartOfficeRecordStatus",
				"replies.id",
				"replies.dispatchedDate",
				"replies.amharicDispatchedDate",
				"replies.referenceNumber",
				"receivingUnits.id",
				"unit.id",
				"unit.name",
				"content.id",
				"content.subject",
				"recordAttachments.id",
				"recordAttachments.fileInfo",
				"rb.id",
			]),
			query,
		)
			// .orderBy(
			// 	"record.dispatchedDate",
			// 	(order?.dispatchedDate as any) ?? "DESC",
			// )
			// .skip(skip)
			// .take(take)
			.getManyAndCount();

		return {
			items,
			count,
		};
	}

	async uploadStatus(
		payload: UploadRRecordStatusDto,
		user: TCurrentUser,
		manager: EntityManager,
	): Promise<any> {
		const record = await manager.getRepository(Record).findOne({
			where: {
				id: payload.recordId,
				recordTypeKey: In([
					ERecordType.NON_SMART_USER,
					ERecordType.EXTERNAL_NON_SMART_USER,
				]),
			},
			select: {
				id: true,
				isUploadCompleted: true,
				recordTypeKey: true,
				unitId: true,
				userId: true,
				receivingUnits: {
					id: true,
					unitId: true,
				},
				recordBoxes: {
					id: true,
				},
			},
			relations: {
				recordBoxes: true,
				receivingUnits: true,
			},
		});

		if (!record) {
			throw new BadRequestException("non_smart_record_not_found");
		}

		if (!payload.uploadedSuccessfully) {
			await this.dataSource.getRepository(Record).delete(payload.recordId);
			return;
		}

		await safeSave(
			this.dataSource.getRepository(Record),
			{ id: payload.recordId },
			{
				isUploadCompleted: true,
			},
		);

		return record;
	}

	async approveRecordUpload(
		payload: UploadRRecordStatusDto,
		user: TCurrentUser,
		manager: EntityManager,
	): Promise<any> {
		const record = await manager.getRepository(Record).findOne({
			where: {
				id: payload.recordId,
				recordTypeKey: In([
					ERecordType.NON_SMART_USER,
					ERecordType.EXTERNAL_NON_SMART_USER,
				]),
			},
			select: {
				id: true,
				isUploadCompleted: true,
				recordTypeKey: true,
				unitId: true,
				userId: true,
				receivingUnits: {
					id: true,
					unitId: true,
				},
				recordBoxes: {
					id: true,
				},
			},
			relations: {
				recordBoxes: true,
				receivingUnits: true,
			},
		});

		if (!record) {
			throw new BadRequestException("non_smart_record_not_found");
		}

		if (record.unitId && record.unitId !== user.employee.unitId) {
			throw new BadRequestException("user_not_in_current_unit");
		}

		if (
			record.recordTypeKey === ERecordType.NON_SMART_USER &&
			record.userId &&
			record.userId !== user.id
		) {
			throw new BadRequestException("user_not_owner_of_record");
		}

		if (
			record.recordTypeKey === ERecordType.EXTERNAL_NON_SMART_USER &&
			!record.receivingUnits.some(
				(unit) => unit.unitId === user.employee.unitId,
			)
		) {
			throw new BadRequestException("record_is_not_this_unit_id");
		}

		if (record.recordBoxes.length) {
			throw new BadRequestException("record_has_started_being_assigned");
		}

		if (!payload.uploadedSuccessfully) {
			await this.dataSource.getRepository(Record).delete(payload.recordId);
			return;
		}

		return record;
	}

	async getRecordForSecuring(
		manager: EntityManager,
		recordId: string,
		user: TCurrentUser,
	) {
		const initiatorId = user.employee.position.isDelegate
			? user.employee.position.delegatorId
			: user.employee.position.employeePositionId;

		const record = await manager.getRepository(Record).findOne({
			where: {
				id: recordId,
			},
			select: {
				id: true,
				initiatorId: true,
				delegateInitiatorId: true,
				isSecured: true,
				statusKey: true,
				isUrgent: true,
				isLocked: true,
			},
		});

		if (!record || !canUserActAsRecordInitiator(record, user)) {
			throw new NotFoundException("record_not_found_or_user_not_initiator");
		}

		return record;
	}

	async getRecordForLocking(
		manager: EntityManager,
		recordId: string,
		user: TCurrentUser,
	) {
		const record = await manager.getRepository(Record).findOne({
			where: {
				id: recordId,
			},
			select: {
				id: true,
				isSecured: true,
				statusKey: true,
				isUrgent: true,
				isLocked: true,
			},
		});

		if (!record) {
			throw new NotFoundException("record_not_found");
		}

		return record;
	}

	async updateRecordSecured(
		manager: EntityManager,
		recordId: string,
		secure: boolean,
	) {
		await Promise.all([
			safeSave(
				manager.getRepository(Record),
				{ id: recordId },
				{ isSecured: secure },
			),
			safeSave(
				manager.getRepository(RecordContent),
				{ recordId: recordId, isCurrent: true },
				{ isSecured: secure },
			),
		]);

		return;
	}

	async updateRecordUrgent(
		manager: EntityManager,
		recordId: string,
		urgent: boolean,
	) {
		await Promise.all([
			safeSave(
				manager.getRepository(Record),
				{ id: recordId },
				{ isUrgent: urgent },
			),
			safeSave(
				manager.getRepository(RecordContent),
				{ recordId: recordId, isCurrent: true },
				{ isUrgent: urgent },
			),
		]);

		return;
	}

	async updateRecordLocked(
		manager: EntityManager,
		recordId: string,
		locked: boolean,
	) {
		await safeSave(
			manager.getRepository(Record),
			{ id: recordId },
			{ isLocked: locked },
		);

		return;
	}

	async uploadOnRecordBox(
		record: Record,
		user: TCurrentUser,
		manager?: EntityManager,
	) {
		const now = new Date();
		const amharicNow = await formatEthiopianDateAmharic(now.getTime());
		const recordBoxes = manager.getRepository(RecordBox).create(
			record.receivingUnits.map((ru) => ({
				amharicCreatedAt: amharicNow,
				recordTypeKey: ERecordType.NON_SMART_USER,
				recordId: record.id,
				unitId: ru.unitId,
				status: EMailBoxRecordStatus.DRAFT,
			})),
		);

		// const incomingInstances = manager.getRepository(IncomingInstance).create({
		// 	assigneePositionId: user.employee.position.id,
		// 	assigneeId: user.employee.position.employeePositionId,
		// 	assignerId: user.employee.position.employeePositionId,
		// 	status: EIncomingWorkflowStatus.DRAFT,
		// 	recordId: record.id,
		// 	amharicCreatedAt: amharicNow,
		// });
		const createdRecordViewers = await this.getRecordViewers(
			user,
			manager,
			record,
		);

		await Promise.all([
			manager.getRepository(RecordBox).insert(recordBoxes),
			// manager.getRepository(IncomingInstance).insert(incomingInstances),
			manager
				.getRepository(RecordViewer)
				.insert(createdRecordViewers),
			safeSave(
				manager.getRepository(Record),
				{ id: record.id },
				{
					dispatchedDate: now,
					amharicDispatchedDate: amharicNow,
				},
			),
		]);

		return {
			recordId: record.id,
			recordBoxes: recordBoxes.map((rb) => rb?.id),
		};
	}

	private async getRecordViewers(
		user: TCurrentUser,
		manager: EntityManager,
		record: Record,
	) {
		const roPosition = await this.getROPosition(user.employee.unitId, manager);

		const createdRecordViewers = manager.getRepository(RecordViewer).create(
			roPosition.map((pos) => ({
				type: ERecordViewerType.RECEIVER_RO,
				positionId: pos.id,
				viewedAt: new Date(),
				recordId: record.id,
			})),
		);
		return createdRecordViewers;
	}

	async getROPosition(unitId: string, manager: EntityManager) {
		const position = await manager.getRepository(Position).find({
			where: {
				unitId: unitId,
				positionType: {
					positionTypePermissions: {
						permission: {
							key: EPermissionKey.CAN_DISPATCH_RECORDS,
						},
					},
				},
			},
			select: {
				id: true,
			},
		});

		return position;
	}

	async initiateRecord(itemData: CreateRecordDto, user: TCurrentUser) {
		return await this.initiateRecordWithManager(itemData, user);
	}

	async removeReceivers(recordContentId: string, manager: EntityManager) {
		await manager.getRepository(RecordReceiverEmployee).delete({
			recordContentId,
		});
	}
	async initiateRecordWithManager(
		itemData: CreateRecordDto,
		user: TCurrentUser,
		manager?: EntityManager,
	) {
		const em = manager ?? this.dataSource.manager;
		await this.ccPositionTypeHelper.expandCcFromPositionTypes(
			itemData,
			user,
			em,
		);

		const receiverEmployees = itemData.isForAll
			? []
			: itemData.toEmployees?.map((i, ind) => ({
					employeePositionId: i,
					order: ind,
				}));

		const receiverPositions = itemData.isForAll
			? []
			: itemData.toPositions?.map((i, ind) => ({
					positionId: i,
					order: ind,
				}));

		const recordTagIds = itemData.recordTagIds?.map((id) => ({
			recordTagId: id,
		}));

		// if (itemData.recordType === ERecordType.INTERNAL)
		await this.assignInternalPrefixes(itemData);

		if (itemData.recordType === ERecordType.DIRECT)
			await this.handleDirectRecordConfig(itemData);

		const ccs = this.mapRecordCCs(itemData);

		const collaborators =
			itemData.initiationType === ERecordInitiation.TEAM
				? await this.mapRecordCollaborators(itemData, user)
				: [];

		const recordViewers = this.includeCollaboratorsAsViewers(
			collaborators,
			itemData,
			user,
		);

		const customReference = await this.resolveCustomReferenceNumber(
			itemData,
			user,
			em,
		);

		const record = await this.createRecordFromRequest(
			itemData,
			user,
			ccs,
			em,
			receiverEmployees,
			receiverPositions,
			recordTagIds,
			collaborators,
			recordViewers,
			customReference,
		);

		return await em.getRepository(Record).save(record);
	}

	private async createRecordFromRequest(
		itemData: CreateRecordDto,
		user: TCurrentUser,
		ccs: RecordCC[],
		em: EntityManager,
		receiverEmployees: { employeePositionId: string; order: number }[],
		receiverPositions: { positionId: string; order: number }[],
		recordTagIds: { recordTagId: string }[],
		collaborators: RecordCollaborator[],
		recordViewers: RecordViewer[],
		customReference: {
			referenceNumber: string | null;
			isCustomReferenceNumber: boolean;
		},
	) {
		const now = await formatEthiopianDateAmharic(new Date().getTime());

		const nonSmartReceivers: Partial<RecordNonSmartReceiver>[] = [];
		const units: Partial<RecordReceivingUnit>[] =
			itemData.recordType === ERecordType.INTERNAL
				? [{ unitId: user.employee.unitId }]
				: [];

		if (!itemData.isForAll) {
			for (const [groupIndex, i] of (itemData.receiverList ?? []).entries()) {
				for (const [index, r] of i.receivers.entries()) {
					if (r.type === ERecordReceiverType.NON_SMART) {
						nonSmartReceivers.push({
							name: r.name,
							prefix: i.prefix,
							suffix: i.suffix,
							isCc: false,
							order: index,
							groupOrder: groupIndex,
						});
					} else if (r.type === ERecordReceiverType.UNIT) {
						units.push({
							unitId: r.unitId,
							prefix: i.prefix,
							suffix: i.suffix,
							order: index,
							groupOrder: groupIndex,
						});
					}
				}
			}
		}

		for (const [groupIndex, i] of (itemData.ccList ?? []).entries()) {
			for (const [receiverIndex, r] of i.receivers.entries()) {
				if (r.type === ERecordReceiverType.NON_SMART) {
					nonSmartReceivers.push({
						name: r.name,
						prefix: i.prefix,
						suffix: i.suffix,
						isCc: true,
						order: receiverIndex,
						groupOrder: groupIndex,
					});
				} else if (r.type === ERecordReceiverType.UNIT) {
					ccs.push(
						em.getRepository(RecordCC).create({
							unitId: r.unitId,
							prefix: i.prefix,
							suffix: i.suffix,
							order: receiverIndex,
							groupOrder: groupIndex,
							type: ERecordCC.EXTERNAL,
						}),
					);
				}
			}
		}

		for (const [groupIndex, i] of (
			itemData.forYourReferenceList ?? []
		).entries()) {
			for (const [receiverIndex, r] of i.receivers.entries()) {
				if (r.type === ERecordReceiverType.NON_SMART) {
					nonSmartReceivers.push({
						name: r.name,
						prefix: i.prefix,
						suffix: i.suffix,
						isCc: false,
						isForYourReference: true,
						order: receiverIndex,
						groupOrder: groupIndex,
					});
				} else if (r.type === ERecordReceiverType.UNIT) {
					ccs.push(
						em.getRepository(RecordCC).create({
							unitId: r.unitId,
							prefix: i.prefix,
							isForYourReference: true,
							suffix: i.suffix,
							order: receiverIndex,
							groupOrder: groupIndex,
							type: ERecordCC.EXTERNAL,
						}),
					);
				}
			}
		}

		const content = em.getRepository(RecordContent).create({
			body: itemData.body,
			amharicCreatedAt: now,
			ccs: ccs,
			subject: itemData.subject,
			sincerelyText: itemData.sincerelyText,
			version: 1,
			isCurrent: true,
			isForAll: itemData.isForAll ?? false,
			suffix: itemData.suffix ? itemData.suffix : null,
			prefix: itemData.prefix ? itemData.prefix : null,
			suffixCC: itemData.suffixCC ? itemData.suffixCC : null,
			prefixCC: itemData.prefixCC ? itemData.prefixCC : null,
			receiverEmployees: receiverEmployees,
			receiverPositions: receiverPositions,
			recordTagRecords: recordTagIds,
			// nonSmartOfficeReceiverCCs: itemData.nonSmartOfficeReceiverCCs,
			// nonSmartOfficeReceivers: itemData.nonSmartOfficeReceivers,
			// nonSmartOfficeReceiverEmployeeCCs:
			// 	itemData.nonSmartOfficeReceiverEmployeeCCs,
			nonSmartReceivers: nonSmartReceivers,
			recordTemplateId: itemData?.recordTemplateId
				? itemData.recordTemplateId
				: null,
			footerId: itemData.footerId,
			headerId: itemData.headerId,
			recordAttachments: itemData.attachments?.map((a) =>
				em.getRepository(RecordAttachment).create({
					fileInfo: a.fileInfo,
					uploadedSuccessfully: true,
					isCurrent: true,
					sourceDocumentId:
						a.sourceDocumentId ??
						extractSourceDocumentIdFromFileInfo(a.fileInfo) ??
						null,
				}),
			),
		});

		const receivingUnits = em.getRepository(RecordReceivingUnit).create(units);

		const record = em.getRepository(Record).create({
			collaborators: collaborators,
			content: [content],
			preferredLanguage: itemData.preferredLanguage,
			isDelegation: itemData.isDelegation || false,
			initiationType: itemData.initiationType,
			isWithTeamSignature: itemData?.isWithTeamSignature ?? false,
			initiatorId: user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId,
			delegateInitiatorId: user.employee.position.isDelegate
				? user.employee.position.employeePositionId
				: null,
			userId: user.id,
			recordTypeKey: itemData.recordType,
			workflowKind: itemData.workflowKind ?? ERecordWorkflowKind.STANDARD,
			unitId: user.employee.unitId,
			inReplyToId: itemData?.inReplyToId,
			inReplyToIncomingInstanceId: itemData?.inReplyToIncomingInstanceId,
			receivingUnits,
			amharicCreatedAt: now,
			letterName: itemData.letterName,
			initiatedAs: itemData.initiatedAs,
			recordViewers,
			initiatorPositionId:
				itemData.initiatedAs === ERecordInitiatorRole.POSITION
					? user.employee.position.id
					: undefined,
			referenceNumber: customReference.referenceNumber,
			isCustomReferenceNumber: customReference.isCustomReferenceNumber,
			skipOneLevel: itemData.skipOneLevel === true,
		});
		return record;
	}

	private includeCollaboratorsAsViewers(
		collaborators: RecordCollaborator[],
		itemData: CreateRecordDto,
		user: TCurrentUser,
	) {
		const recordViewers: Partial<RecordViewer[]> = [
			{
				type: ERecordViewerType.INITIATOR,
				positionId:
					itemData.initiatedAs === ERecordInitiatorRole.POSITION
						? user.employee.position.id
						: undefined,
				userId:
					itemData.initiatedAs === ERecordInitiatorRole.SELF
						? user.id
						: undefined,
				viewedAt: new Date(),
			},
		];

		for (const collab of collaborators) {
			if (collab.userId === user.id) continue;

			recordViewers.push({
				type: ERecordViewerType.TEAM_MEMBER,
				userId: collab.userId,
			});
		}

		return recordViewers;
	}

	private async assignInternalPrefixes(itemData: CreateRecordDto) {
		const recordTypeKey =
			itemData.recordType === ERecordType.INTERNAL_MEMO
				? ERecordType.INTERNAL_MEMO
				: ERecordType.INTERNAL;

		const [prefixes, suffixes] = await Promise.all([
			this.dataSource.getRepository(RecordPrefix).find({
				where: {
					unitId: itemData.unitId,
					recordTypeKey,
				},
				select: {
					id: true,
					name: true,
					isForCC: true,
				},
			}),
			this.dataSource.getRepository(RecordSuffix).find({
				where: {
					unitId: itemData.unitId,
					recordTypeKey,
				},
				select: {
					id: true,
					name: true,
					isForCC: true,
				},
			}),
		]);

		const prefixCC = prefixes.find((p) => p.isForCC);
		const prefix = prefixes.find((p) => !p.isForCC);

		const suffixCC = suffixes.find((s) => s.isForCC);
		const suffix = suffixes.find((s) => !s.isForCC);

		itemData.suffix = suffix?.name?.[itemData?.preferredLanguage ?? "am"] ?? "";
		itemData.suffixCC =
			suffixCC?.name?.[itemData?.preferredLanguage ?? "am"] ?? "";
		itemData.prefix = prefix?.name?.[itemData?.preferredLanguage ?? "am"] ?? "";
		itemData.prefixCC =
			prefixCC?.name?.[itemData?.preferredLanguage ?? "am"] ?? "";

		itemData.cc = itemData.cc?.map((c) => ({
			...c,
			prefix: c.prefix,
			// prefix: prefixCC?.name?.[itemData?.preferredLanguage ?? "am"] ?? "",
			suffix:
				c.suffix ?? suffixCC?.name?.[itemData?.preferredLanguage ?? "am"] ?? "",
		}));
	}

	private async handleDirectRecordConfig(itemData: CreateRecordDto) {
		const unitConf = await this.dataSource
			.getRepository(UnitConfiguration)
			.findOne({
				where: {
					unitId: itemData.unitId,
				},
			});

		if (!unitConf?.shouldDirectRecordHaveHeaderAndFooter) {
			itemData.headerId = null;
			itemData.footerId = null;
		}
	}

	async updateRecord(
		id: string,
		itemData: CreateRecordDto,
		user: TCurrentUser,
	): Promise<any> {
		return await this.dataSource.transaction(async (manager) => {
			return await this.updateRecordWithManager(id, itemData, user, manager);
		});
	}

	async getDelegationDateRangeUpdateContext(
		recordId: string,
		user: TCurrentUser,
		manager?: EntityManager,
	) {
		if (!manager) {
			return await this.dataSource.transaction(async (m) => {
				return await this.getDelegationDateRangeUpdateContext(
					recordId,
					user,
					m,
				);
			});
		}

		const draftRecord = await this.getDraftRecord(recordId, false, manager);

		const isNotYetDispatched =
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.APPROVED] ||
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.DRAFT] ||
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.RETURNED] ||
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.ADJUSTMENT];

		if (!isNotYetDispatched) {
			throw new BadRequestException(
				"delegation_record_can_only_be_updated_before_dispatch",
			);
		}

		const isInitiator = canUserActAsRecordInitiator(draftRecord, user);
		if (!isInitiator) {
			throw new BadRequestException("user_is_not_the_initiator_of_the_record");
		}

		const record = await manager.getRepository(Record).findOne({
			where: {
				id: recordId,
				content: {
					isCurrent: true,
				},
			},
			select: {
				id: true,
				isDelegation: true,
				preferredLanguage: true,
				unitId: true,
				content: {
					id: true,
					isCurrent: true,
					version: true,
					recordTemplateId: true,
					receiverEmployees: {
						employeePositionId: true,
					},
				},
			},
			relations: {
				content: {
					receiverEmployees: true,
				},
			},
		});

		if (!record) {
			throw new NotFoundException("record_not_found");
		}

		if (!record.isDelegation) {
			throw new BadRequestException("record_not_marked_for_delegation");
		}

		const currentContent = record.content.find((c) => c.isCurrent);
		if (!currentContent) {
			throw new BadRequestException("current_record_content_not_found");
		}

		if (!currentContent.recordTemplateId) {
			throw new BadRequestException("delegation_record_template_not_found");
		}

		const delegateEmployeePositionId =
			currentContent.receiverEmployees?.[0]?.employeePositionId;
		if (!delegateEmployeePositionId) {
			throw new BadRequestException("delegated_employee_position_not_found");
		}

		return {
			recordId: record.id,
			recordContentId: currentContent.id,
			version: currentContent.version,
			recordTemplateId: currentContent.recordTemplateId,
			preferredLanguage: record.preferredLanguage,
			unitId: record.unitId,
			delegateEmployeePositionId,
			locale: record.preferredLanguage,
		};
	}

	async updateDelegationRecordBody(
		recordContentId: string,
		payload: {
			body: string;
			suffix: string;
			prefix: string;
			suffixCC: string;
			prefixCC: string;
			subject: string;
			sincerelyText: string;
		},
		manager?: EntityManager,
	) {
		const repo = manager
			? manager.getRepository(RecordContent)
			: this.dataSource.getRepository(RecordContent);
		await repo.update(
			{ id: recordContentId },
			{
				body: payload.body,
				subject: payload.subject,
				sincerelyText: payload.sincerelyText,
				suffix: payload.suffix,
				prefix: payload.prefix,
				suffixCC: payload.suffixCC,
				prefixCC: payload.prefixCC,
			},
		);
	}

	async updateDelegationEditArtifacts(
		recordContentId: string,
		version: number,
		payload: {
			cc?: {
				positionId?: string;
				employeePositionId?: string;
				unitId: string;
				type: ERecordCC;
				prefix?: string;
				suffix?: string;
				isForYourReference?: boolean;
			}[];
			ccPositionTypeIds?: string[];
			locale?: EPReferredLanguage;
			unitId: string;
			toEmployees: string[];
			signatureId?: string;
			stampId?: string;
			recordId: string;
		},
		user: TCurrentUser,
		manager?: EntityManager,
	) {
		const m = manager ?? this.dataSource.manager;

		if (payload.ccPositionTypeIds?.length) {
			await this.ccPositionTypeHelper.expandDelegationCcFromPositionTypes(
				{
					cc: payload.cc,
					ccPositionTypeIds: payload.ccPositionTypeIds,
					toEmployees: payload.toEmployees,
					preferredLanguage: payload.locale,
				},
				user,
				m,
			);
		}

		if (payload.toEmployees?.length) {
			await m.getRepository(RecordReceiverEmployee).delete({ recordContentId });
			await m.getRepository(RecordReceiverEmployee).insert(
				payload.toEmployees.map((employeePositionId) => ({
					employeePositionId,
					recordContentId,
				})),
			);
		}

		if (payload.cc !== undefined) {
			const config = await this.getUnitSuffixAndPrefixForCC(
				payload.unitId,
				payload.locale,
				m,
			);
			await m.getRepository(RecordCC).delete({ recordContentId });
			if (payload.cc.length > 0) {
				await m.getRepository(RecordCC).insert(
					payload.cc.map((cc, index) => ({
						recordContentId,
						positionId: cc.positionId,
						employeePositionId: cc.employeePositionId,
						unitId: cc.unitId,
						type: cc.type,
						prefix: cc.prefix,
						suffix: cc.suffix ?? config.suffixCC,
						isForYourReference: cc.isForYourReference ?? false,
						order: index,
					})),
				);
			}
		}

		await manager.getRepository(RecordStamp).delete({ recordContentId });
		await manager.getRepository(RecordSignature).delete({ recordContentId });

		if (payload.locale) {
			await m
				.getRepository(Record)
				.update(
					{ id: payload.recordId },
					{ preferredLanguage: payload.locale },
				);
		}
	}

	async updateRecordWithManager(
		id: string,
		itemData: CreateRecordDto,
		user: TCurrentUser,
		manager?: EntityManager,
	): Promise<any> {
		if (!manager) {
			return await this.dataSource.transaction(async (m) => {
				return await this.updateRecordWithManager(id, itemData, user, m);
			});
		}

		const draftRecord = await this.getDraftRecord(id, false, manager, true);

		await this.checkRecordUpdatePermission(draftRecord, user, manager);

		const isInitiator = canUserActAsRecordInitiator(draftRecord, user);
		if (!isInitiator) {
			this.checkNonInitiatorFieldRestrictions(draftRecord, itemData);
		}

		await this.removePreviousInfo(manager, draftRecord, {
			replaceAttachments: itemData.attachments !== undefined,
		});

		await this.ccPositionTypeHelper.expandCcFromPositionTypes(
			itemData,
			user,
			manager,
		);

		// if (itemData.recordType === ERecordType.INTERNAL)
		await this.assignInternalPrefixes(itemData);

		if (itemData.recordType === ERecordType.DIRECT)
			await this.handleDirectRecordConfig(itemData);

		const receiverEmployees = itemData.isForAll
			? []
			: itemData.toEmployees?.map((i, order) => ({
					employeePositionId: i,
					recordId: draftRecord.id,
					recordContentId: draftRecord.content.find((c) => c.isCurrent).id,
					order,
				}));
		const receiverPositions = itemData.isForAll
			? []
			: itemData.toPositions?.map((i, order) => ({
					positionId: i,
					recordId: draftRecord.id,
					recordContentId: draftRecord.content.find((c) => c.isCurrent).id,
					order,
				}));

		const recordTagIds = itemData.recordTagIds?.map((id) => ({
			recordTagId: id,
			recordContentId: draftRecord.content.find((c) => c.isCurrent).id,
		}));

		const createdCC = this.mapRecordCCs(itemData, draftRecord.content[0].id);

		const collaborators =
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.DRAFT]
				? await this.mapRecordCollaborators(itemData, user, draftRecord.id)
				: [];

		const recordViewers = this.includeCollaboratorsAsViewers(
			collaborators,
			itemData,
			user,
		);

		const customReference = await this.resolveCustomReferenceNumber(
			itemData,
			user,
			manager,
		);

		const nonSmartReceivers: Partial<RecordNonSmartReceiver>[] = [];
		const units: Partial<RecordReceivingUnit>[] =
			itemData.recordType === ERecordType.INTERNAL
				? [{ unitId: user.employee.unitId }]
				: [];

		if (!itemData.isForAll) {
			itemData?.receiverList?.forEach((i, groupIndex) => {
				i?.receivers?.forEach((r, index) => {
					if (r.type === ERecordReceiverType.NON_SMART) {
						nonSmartReceivers.push({
							name: r.name,
							prefix: i.prefix,
							suffix: i.suffix,
							isCc: false,
							order: index,
							groupOrder: groupIndex,
						});
					} else if (r.type === ERecordReceiverType.UNIT) {
						units.push({
							unitId: r.unitId,
							prefix: i.prefix,
							suffix: i.suffix,
							order: index,
							groupOrder: groupIndex,
						});
					}
				});
			});
		}

		itemData?.ccList?.forEach((i, groupIndex) => {
			i?.receivers?.forEach((r, index) => {
				if (r.type === ERecordReceiverType.NON_SMART) {
					nonSmartReceivers.push({
						name: r.name,
						prefix: i.prefix,
						suffix: i.suffix,
						isCc: true,
						order: index,
						groupOrder: groupIndex,
					});
				} else if (r.type === ERecordReceiverType.UNIT) {
					createdCC.push(
						this.dataSource.getRepository(RecordCC).create({
							unitId: r.unitId,
							prefix: i.prefix,
							suffix: i.suffix,
							order: index,
							groupOrder: groupIndex,
							type: ERecordCC.EXTERNAL,
						}),
					);
				}
			});
		});

		itemData?.forYourReferenceList?.forEach((i, groupIndex) => {
			i?.receivers?.forEach((r, index) => {
				if (r.type === ERecordReceiverType.NON_SMART) {
					nonSmartReceivers.push({
						name: r.name,
						prefix: i.prefix,
						suffix: i.suffix,
						isCc: false,
						isForYourReference: true,
						order: index,
						groupOrder: groupIndex,
					});
				} else if (r.type === ERecordReceiverType.UNIT) {
					createdCC.push(
						this.dataSource.getRepository(RecordCC).create({
							unitId: r.unitId,
							prefix: i.prefix,
							suffix: i.suffix,
							isForYourReference: true,
							order: index,
							groupOrder: groupIndex,
							type: ERecordCC.EXTERNAL,
						}),
					);
				}
			});
		});

		const content = this.dataSource.getRepository(RecordContent).create({
			id: draftRecord.content.find((c) => c.isCurrent).id,
			body: itemData.body,
			// ccs: createdCC,
			ccs: createdCC,
			subject: itemData.subject,
			sincerelyText: itemData.sincerelyText,
			version: draftRecord.content.find((c) => c.isCurrent).version,
			recordId: draftRecord.id,
			isForAll: itemData.isForAll ?? false,
			suffix: itemData.suffix ? itemData.suffix : null,
			prefix: itemData.prefix ? itemData.prefix : null,
			suffixCC: itemData.suffixCC ? itemData.suffixCC : null,
			prefixCC: itemData.prefixCC ? itemData.prefixCC : null,
			headerId: itemData.headerId,
			footerId: itemData.footerId,
			receiverEmployees: receiverEmployees,
			receiverPositions: receiverPositions,
			recordTagRecords: recordTagIds,
			// nonSmartOfficeReceiverCCs: itemData.nonSmartOfficeReceiverCCs,
			// nonSmartOfficeReceivers: itemData.nonSmartOfficeReceivers,
			// nonSmartOfficeReceiverEmployeeCCs:
			// 	itemData.nonSmartOfficeReceiverEmployeeCCs,
			nonSmartReceivers: nonSmartReceivers,
			recordTemplateId: itemData?.recordTemplateId
				? itemData.recordTemplateId
				: null,
		});

		const attachments = await this.mapRecordAttachmentsForSave(
			manager,
			draftRecord.id,
			content.id,
			itemData.attachments,
		);

		const receivingUnits = this.dataSource
			.getRepository(RecordReceivingUnit)
			.create(units);

		if (itemData.inReplyToIncomingInstanceId) {
			const incomingInstance = await this.dataSource
				.getRepository(IncomingInstance)
				.findOne({
					where: {
						id: itemData.inReplyToIncomingInstanceId,
					},
					select: {
						recordId: true,
						id: true,
					},
				});
			itemData.inReplyToId = incomingInstance.recordId;

			const now = await formatEthiopianDateAmharic(new Date().getTime());

			await safeSave(
				this.dataSource.getRepository(IncomingInstance),
				{ id: incomingInstance.id },
				{
					repliedAt: new Date(),
					amharicRepliedAt: now,
					status: EIncomingWorkflowStatus.REPLIED,
				},
			);
		}

		const keepReturnStatus =
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.ADJUSTMENT] ||
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.RETURNED];

		// Never force Draft over Adjustment/Returned — that wiped request-form
		// resubmit eligibility when FE saved the letter via the standard update API.
		const recordStatusKey = keepReturnStatus
			? draftRecord.statusKey
			: canUserActAsRecordInitiator(draftRecord, user)
				? RecordStatusLabel[ERecordStatus.DRAFT]
				: draftRecord.statusKey;

		// Partial create()+save() nulls unset columns (workflowKind, requestTypeKey,
		// metadata, fileInfo, …). Patch only editable letter fields.
		await safeSave(
			manager.getRepository(Record),
			{ id: draftRecord.id },
			{
				initiationType: itemData.initiationType,
				isWithTeamSignature: itemData?.isWithTeamSignature ?? false,
				recordTypeKey: itemData.recordType,
				unitId: itemData.unitId,
				letterName: itemData.letterName,
				preferredLanguage: itemData.preferredLanguage,
				inReplyToId: itemData?.inReplyToId,
				inReplyToIncomingInstanceId: itemData?.inReplyToIncomingInstanceId,
				statusKey: recordStatusKey,
				initiatedAs: itemData.initiatedAs,
				initiatorPositionId: draftRecord.initiatorPositionId,
				referenceNumber: customReference.referenceNumber,
				isCustomReferenceNumber: customReference.isCustomReferenceNumber,
				skipOneLevel: itemData.skipOneLevel === true,
			},
		);

		await manager.getRepository(RecordViewer).save(
			recordViewers.map((viewer) => ({
				...viewer,
				recordId: draftRecord.id,
			})),
		);
		await manager.getRepository(RecordReceivingUnit).save(
			receivingUnits.map((unit) => ({
				...unit,
				recordId: draftRecord.id,
			})),
		);

		if (draftRecord.statusKey === RecordStatusLabel[ERecordStatus.DRAFT]) {
			await manager.getRepository(RecordCollaborator).delete({
				recordId: draftRecord.id,
			});
			await manager.getRepository(RecordCollaborator).save(collaborators);
		}

		const existingContent = await manager.getRepository(RecordContent).findOne({
			where: { id: content.id },
			select: {
				id: true,
				date: true,
				amharicCreatedAt: true,
				sealId: true,
				attachmentSealId: true,
			},
		});
		await manager.getRepository(RecordContent).save({
			...content,
			date: existingContent?.date ?? content.date,
			amharicCreatedAt: existingContent?.amharicCreatedAt,
			sealId: existingContent?.sealId,
			attachmentSealId: existingContent?.attachmentSealId,
		});
		if (attachments !== undefined) {
			await manager.getRepository(RecordAttachment).save(attachments);
		}

		return manager.getRepository(Record).findOne({
			where: { id: draftRecord.id },
			relations: {
				receivingUnits: true,
				recordViewers: true,
			},
		});
	}

	private async mapRecordAttachmentsForSave(
		manager: EntityManager,
		recordId: string,
		recordContentId: string,
		attachments?: CreateRecordAttachmentDto[],
	): Promise<RecordAttachment[] | undefined> {
		if (attachments == null) {
			return undefined;
		}
		if (!attachments.length) {
			return [];
		}

		const linkedDocs = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
			select: { documentId: true },
		});
		const knownDocumentIds = linkedDocs
			.map((link) => link.documentId)
			.filter(Boolean);

		return attachments.map((attachment) =>
			manager.getRepository(RecordAttachment).create({
				fileInfo: attachment.fileInfo,
				recordContentId,
				uploadedSuccessfully: true,
				isCurrent: true,
				sourceDocumentId:
					attachment.sourceDocumentId ??
					extractSourceDocumentIdFromFileInfo(
						attachment.fileInfo,
						knownDocumentIds,
					) ??
					null,
			}),
		);
	}

	private async removePreviousInfo(
		manager: EntityManager,
		draftRecord: Record,
		options?: { replaceAttachments?: boolean },
	) {
		const contentId = draftRecord.content.find((c) => c.isCurrent).id;
		await Promise.all([
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.DRAFT]
				? manager.getRepository(RecordCollaborator).delete({
						recordId: draftRecord.id,
						isCurrent: true,
					})
				: Promise.resolve(),
			manager.getRepository(RecordViewer).delete({
				recordId: draftRecord.id,
			}),
			manager.getRepository(RecordReceiverEmployee).delete({
				recordContentId: contentId,
			}),
			manager.getRepository(RecordReceiverPosition).delete({
				recordContentId: contentId,
			}),
			manager.getRepository(RecordCC).delete({
				recordContentId: contentId,
			}),
			manager.getRepository(RecordTagRecord).delete({
				recordContentId: contentId,
			}),
			manager.getRepository(RecordReceivingUnit).delete({
				recordId: draftRecord.id,
			}),
			options?.replaceAttachments !== false
				? manager.getRepository(RecordAttachment).delete({
						recordContentId: contentId,
					})
				: Promise.resolve(),
			manager.getRepository(RecordNonSmartReceiver).delete({
				recordContentId: contentId,
			}),
		]);
	}

	private mapRecordCCs(itemData: CreateRecordDto, contentId?: string) {
		const ccs: Partial<RecordCC>[] = itemData.cc?.map((c, ind) => ({
			positionId: c.positionId,
			unitId: c.unitId,
			employeePositionId: c?.employeePositionId,
			recordContentId: contentId,
			type: c.type,
			order: ind,
			isForYourReference: c.isForYourReference,
			prefix: c.prefix,
			suffix: c.suffix,
		}));

		const createdCC = this.dataSource.getRepository(RecordCC).create(ccs);
		return createdCC;
	}

	private async mapRecordCollaborators(
		itemData: CreateRecordDto,
		user: TCurrentUser,
		recordId?: string,
	) {
		if (
			!itemData.collaborators.includes(
				user.employee.position.employeePositionId,
			)
		) {
			itemData.collaborators.push(user.employee.position.employeePositionId);
		}

		const users = await this.dataSource.getRepository(Employee).find({
			where: {
				employeePositions: {
					id: In(itemData.collaborators),
					isCurrent: true,
				},
			},
			relations: {
				employeePositions: true,
			},
			select: {
				employeePositions: {
					id: true,
				},
				userId: true,
				id: true,
			},
		});

		const now = await formatEthiopianDateAmharic(new Date().getTime());

		const collaborators = itemData.collaborators.map((c) => ({
			employeePositionId: c,
			signStatus: ESignStatus.DRAFT,
			recordId,
			isCurrent: true,
			userId: users.find((u) =>
				u.employeePositions.find((epId) => epId.id === c),
			)?.userId,
			amharicCreatedAt: now,
		}));

		const createdCollaborators = this.dataSource
			.getRepository(RecordCollaborator)
			.create(collaborators);
		return createdCollaborators;
	}

	async deleteDraftRecord(
		id: string,
		recordContentId: string,
		manager?: EntityManager,
	): Promise<any> {
		await manager.getRepository(RecordCollaborator).delete({ recordId: id });
		await manager
			.getRepository(RecordReceiverEmployee)
			.delete({ recordContentId });
		await manager
			.getRepository(RecordReceiverPosition)
			.delete({ recordContentId });
		await manager.getRepository(RecordContent).delete(recordContentId);
		return await manager.getRepository(Record).delete(id);
	}

	async updateFileInfo(
		// manager: EntityManager,
		payload: { recordId: string; minioFileInfo: MinioFileOptions },
	) {
		await safeSave(
			this.recordRepository,
			{ id: payload.recordId },
			{
				fileInfo: payload.minioFileInfo,
				isFinalLookGenerated: true,
			},
		);
	}

	async updateLayoutOverrides(
		recordId: string,
		layoutOverrides: { [key: string]: unknown } | null,
	) {
		await safeSave(
			this.recordRepository,
			{ id: recordId },
			{ layoutOverrides },
		);
	}

	async updateLayoutSnapshot(
		recordId: string,
		layoutSnapshot: TemplateConfigSnapshotPayload | null,
	) {
		await safeSave(this.recordRepository, { id: recordId }, { layoutSnapshot });
	}

	async getRecordLayoutContext(recordId: string) {
		const record = await this.recordRepository.findOne({
			where: { id: recordId },
			select: {
				id: true,
				unitId: true,
				layoutOverrides: true,
				layoutSnapshot: true,
				isFinalLookGenerated: true,
			},
		});
		if (!record) throw new NotFoundException("record_not_found");
		return record;
	}

	async updateAttachmentFileInfo(
		// manager: EntityManager,
		payload: { id: string; minioFileInfo: MinioFileOptions },
	) {
		await safeSave(
			this.dataSource.getRepository(RecordAttachment),
			{ id: payload.id },
			{
				sealedFileInfo: payload.minioFileInfo,
			},
		);
	}

	async flagRecordGenerationStart(recordId: string, manager: EntityManager) {
		await safeSave(
			manager.getRepository(Record),
			{ id: recordId },
			{
				isFinalLookGenerated: false,
			},
		);
	}

	async getRecordICanSee(
		recordId: string,
		user: TCurrentUser,
	): Promise<Record> {
		const myRecord = await this.recordRepository.findOne({
			where: {
				id: recordId,
				content: {
					isCurrent: true,
				},
				// recordViewers: [
				// 	{ positionId: user.employee.position.id },
				// 	{ userId: user.id },
				// ],
			},
			relations: {
				content: true,
			},
		});

		if (!myRecord)
			throw new NotFoundException("record_for_you_to_see_is_not_found");

		return myRecord;
	}

	async myRecords(
		employeePositionId: string,
		queryDto: QueryParamsDto<Record>,
		recordQuery: RecordQueryParamsDto,
	) {
		const {
			skip = undefined,
			take = undefined,
			order = undefined,
		} = queryDto || {};

		const where: FindOptionsWhere<Record> = {
			initiatorId: employeePositionId,
			content: {
				isCurrent: true,
				subject: recordQuery?.subject
					? ILike(`%${recordQuery.subject}%`)
					: undefined,
			},
			referenceNumber: recordQuery?.referenceNumber
				? ILike(`%${recordQuery.referenceNumber}%`)
				: undefined,
			statusKey: recordQuery?.status,
		};

		if (recordQuery?.fromCreatedAt && recordQuery?.toCreatedAt) {
			where.createdAt = Between(
				recordQuery.fromCreatedAt,
				recordQuery.toCreatedAt,
			);
		} else if (recordQuery?.fromCreatedAt) {
			where.createdAt = MoreThanOrEqual(recordQuery.fromCreatedAt);
		} else if (recordQuery?.toCreatedAt) {
			where.createdAt = LessThanOrEqual(recordQuery.toCreatedAt);
		}

		const [items, count] = await this.recordRepository.findAndCount({
			where,
			relations: {
				content: {
					receiverPositions: {
						position: true,
					},
					receiverEmployees: {
						employeePosition: {
							employee: true,
						},
					},
				},
				receivingUnits: {
					unit: true,
				},
			},
			select: {
				id: true,
				statusKey: true,
				createdAt: true,
				amharicCreatedAt: true,
				initiationType: true,
				initiatorId: true,
				preferredLanguage: true,
				submittedDate: true,
				amharicSubmittedDate: true,
				dispatchedDate: true,
				amharicDispatchedDate: true,
				recordTypeKey: true,
				referenceNumber: true,
				receivingUnits: {
					id: true,
					unit: {
						id: true,
						name: true,
						key: true,
					},
				},
				content: {
					id: true,
					subject: true,
					nonSmartOfficeReceivers: true,
					receiverPositions: {
						id: true,
						position: {
							id: true,
							name: true,
						},
					},
					receiverEmployees: {
						id: true,
						employeePosition: {
							id: true,
							employee: {
								id: true,
								name: true,
							},
						},
					},
				},
			},
			order: {
				createdAt: order?.createdAt || "DESC",
			},
			skip,
			take,
		});

		return {
			items,
			count,
		};
	}

	async submitForReview(
		manager: EntityManager,
		recordId: string,
	): Promise<any> {
		return await safeSave(
			manager.getRepository(Record),
			{ id: recordId },
			{
				statusKey: RecordStatusLabel[ERecordStatus.TEAM_SIGNATURE],
			},
		);
	}

	async updateMetadataWithInitiatorSignature(
		manager: EntityManager,
		recordId: string,
		initiatorSignatureId: string,
	): Promise<void> {
		const record = await manager.getRepository(Record).findOne({
			where: { id: recordId },
			select: {
				id: true,
				metadata: true,
				initiatorId: true,
			},
		});

		if (record) {
			await manager
				.getRepository(Record)
				.update(
					{ id: recordId },
					{ metadata: { ...(record.metadata ?? {}), initiatorSignatureId } },
				);
		}
	}

	async returnToDraftByTeam(
		recordId: string,
		manager: EntityManager,
	): Promise<any> {
		await Promise.all([
			safeSave(
				manager.getRepository(RecordCollaborator),
				{ recordId },
				{ isCurrent: false },
			),
			safeSave(
				manager.getRepository(Record),
				{ id: recordId },
				{
					statusKey: RecordStatusLabel[ERecordStatus.TEAM_REJECTED],
				},
			),
		]);
	}

	async auditRecordSubmission(
		recordId: string,
		manager: EntityManager,
		metadata: TRecordMetadata,
	) {
		const now = new Date();
		const hasMetadata = !!metadata && Object.keys(metadata).length > 0;

		await safeSave(
			manager.getRepository(Record),
			{ id: recordId },
			{
				submittedDate: now,
				amharicSubmittedDate: await formatEthiopianDateAmharic(now.getTime()),
				metadata,
				withOwnStamp: hasMetadata,
			},
		);
	}

	// async auditRecordGenerationStartingPoint(
	// 	recordId: string,
	// 	manager: EntityManager,
	// ) {
	// 	await safeSave(
	// 		manager.getRepository(Record),
	// 		{ id: recordId },
	// 		{
	// 			isFinalLookGenerated: false,
	// 		},
	// 	);
	// }

	async getRecordMetadataForVerification(recordId: string) {
		const record = await this.recordRepository.findOne({
			where: {
				id: recordId,
				statusKey: In([
					RecordStatusLabel[ERecordStatus.DISPATCHED],
					RecordStatusLabel[ERecordStatus.APPROVED],
				]),
				content: {
					isCurrent: true,
				},
			},
			relations: {
				initiator: {
					employee: true,
				},
				receivingUnits: true,
				content: {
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
				dispatchedDate: true,
				recordPrefixId: true,
				amharicDispatchedDate: true,
				referenceNumber: true,
				preferredLanguage: true,
				recordTypeKey: true,
				receivingUnits: {
					id: true,
					unit: {
						id: true,
						name: true,
					},
				},
				content: {
					id: true,
					version: true,
					subject: true,
					receiverEmployees: {
						id: true,
						employeePosition: {
							id: true,
							position: {
								id: true,
								name: true,
							},
						},
					},
					receiverPositions: {
						id: true,
						position: {
							id: true,
							name: true,
						},
					},
					nonSmartOfficeReceivers: true,
				},
				initiator: {
					employee: {
						id: true,
						name: true,
					},
					id: true,
				},
			},
		});

		if (!record)
			throw new NotFoundException("approved_or_dispatched_record_not_found");

		return record;
	}

	async getDraftRecord(
		id: string,
		toSubmit = false,
		manager?: EntityManager,
		allowSubmitted = false,
		allowApproved = false,
	) {
		const repo = manager
			? manager.getRepository(Record)
			: this.recordRepository;
		const draftRecord = await repo.findOne({
			where: {
				id,
				content: {
					isCurrent: true,
				},
			},
			select: {
				id: true,
				statusKey: true,
				initiatorId: true,
				delegateInitiatorId: true,
				initiationType: true,
				submittedDate: true,
				recordTypeKey: true,
				recordPrefixId: true,
				amharicSubmittedDate: true,
				unitId: true,
				skipOneLevel: true,
				initiatorPositionId: true,
				content: {
					version: true,
					id: true,
					isCurrent: true,
					subject: true,
					receiverEmployees: {
						id: true,
					},
					receiverPositions: {
						id: true,
					},
				},
				collaborators: {
					id: true,
					employeePositionId: true,
				},
				outgoingInstances: {
					id: true,
					currentStepId: true,
					status: true,
					isCurrent: true,
				},
			},
			relations: {
				content: {
					receiverEmployees: true,
					receiverPositions: true,
				},
				collaborators: true,
				outgoingInstances: true,
			},
		});

		if (!draftRecord) throw new NotFoundException("record_not_found");

		const isSubmittedAllowed =
			allowSubmitted &&
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.SUBMITTED];

		const isApprovedAllowed =
			allowApproved &&
			draftRecord.statusKey === RecordStatusLabel[ERecordStatus.APPROVED];

		if (
			draftRecord.statusKey !== RecordStatusLabel[ERecordStatus.DRAFT] &&
			draftRecord.statusKey !== RecordStatusLabel[ERecordStatus.RETURNED] &&
			draftRecord.statusKey !== RecordStatusLabel[ERecordStatus.ADJUSTMENT] &&
			draftRecord.statusKey !==
				RecordStatusLabel[ERecordStatus.TEAM_REJECTED] &&
			!isSubmittedAllowed &&
			!isApprovedAllowed &&
			toSubmit
				? draftRecord.statusKey !==
					RecordStatusLabel[ERecordStatus.TEAM_SIGNATURE]
				: false
		)
			throw new BadRequestException("can_not_change_processed_record");

		draftRecord.content = draftRecord.content.filter((c) => c.isCurrent);

		return draftRecord;
	}

	private async getUnitConfiguration(
		unitId: string,
		manager?: EntityManager,
	): Promise<UnitConfiguration> {
		const repo = manager
			? manager.getRepository(UnitConfiguration)
			: this.dataSource.getRepository(UnitConfiguration);
		return repo.findOne({ where: { unitId } });
	}

	async getUnitSuffixAndPrefix(
		unitId: string,
		locale = "am",
		manager?: EntityManager,
		recordTypeKey: ERecordType = ERecordType.INTERNAL,
	): Promise<{ prefix: string; suffix: string }> {
		const repo = manager
			? manager.getRepository(RecordPrefix)
			: this.dataSource.getRepository(RecordPrefix);
		const prefix = await repo.findOne({
			where: {
				unitId,
				recordTypeKey,
			},
			select: {
				name: true,
				id: true,
			},
		});

		const suffix = manager
			? await manager.getRepository(RecordSuffix).findOne({
					where: {
						unitId,
						recordTypeKey,
					},
					select: {
						name: true,
						id: true,
					},
				})
			: await this.dataSource.getRepository(RecordSuffix).findOne({
					where: {
						unitId,
						recordTypeKey,
					},
					select: {
						name: true,
						id: true,
					},
				});

		return {
			prefix: prefix?.name?.[locale] ?? "",
			suffix: suffix?.name?.[locale] ?? "",
		};
	}

	async getUnitSuffixAndPrefixForCC(
		unitId: string,
		locale = "am",
		manager?: EntityManager,
		recordTypeKey: ERecordType = ERecordType.INTERNAL,
	): Promise<{ prefixCC: string; suffixCC: string }> {
		const repo = manager
			? manager.getRepository(RecordPrefix)
			: this.dataSource.getRepository(RecordPrefix);
		const prefix = await repo.findOne({
			where: {
				unitId,
				isForCC: true,
				recordTypeKey,
			},
			select: {
				name: true,
				id: true,
			},
		});

		const suffix = manager
			? await manager.getRepository(RecordSuffix).findOne({
					where: {
						unitId,
						isForCC: true,
						recordTypeKey,
					},
					select: {
						name: true,
						id: true,
					},
				})
			: await this.dataSource.getRepository(RecordSuffix).findOne({
					where: {
						unitId,
						isForCC: true,
						recordTypeKey,
					},
					select: {
						name: true,
						id: true,
					},
				});

		return {
			prefixCC: prefix?.name?.[locale] ?? "",
			suffixCC: suffix?.name?.[locale] ?? "",
		};
	}

	private async checkRecordUpdatePermission(
		record: Record,
		user: TCurrentUser,
		manager?: EntityManager,
	): Promise<void> {
		const statusKey = record.statusKey;
		const draftStatusKey = RecordStatusLabel[ERecordStatus.DRAFT];
		const adjustmentStatusKey = RecordStatusLabel[ERecordStatus.ADJUSTMENT];
		const returnedStatusKey = RecordStatusLabel[ERecordStatus.RETURNED];
		const teamSignatureStatusKey =
			RecordStatusLabel[ERecordStatus.TEAM_SIGNATURE];
		const teamRejectedStatusKey =
			RecordStatusLabel[ERecordStatus.TEAM_REJECTED];
		const submittedStatusKey = RecordStatusLabel[ERecordStatus.SUBMITTED];

		if (
			statusKey === draftStatusKey ||
			statusKey === adjustmentStatusKey ||
			statusKey === returnedStatusKey
		) {
			await this.checkDraftOrAdjustmentEditPermission(record, user);
			return;
		}

		if (statusKey === teamSignatureStatusKey) {
			await this.checkTeamSignatureEditPermission(record, user, manager);
			return;
		}

		if (statusKey === teamRejectedStatusKey) {
			await this.checkTeamRejectedEditPermission(record, user, manager);
			return;
		}

		if (statusKey === submittedStatusKey) {
			await this.checkSubmittedEditPermission(record, user, manager);
			return;
		}

		throw new ForbiddenException("record_cannot_be_edited");
	}

	private checkNonInitiatorFieldRestrictions(
		draftRecord: Record,
		itemData: CreateRecordDto,
	): void {
		if (itemData.recordType !== draftRecord.recordTypeKey) {
			throw new ForbiddenException("non_initiator_cannot_change_record_type");
		}
		if (itemData.initiationType !== draftRecord.initiationType) {
			throw new ForbiddenException(
				"non_initiator_cannot_change_initiation_type",
			);
		}
		// if (itemData.letterName !== draftRecord.letterName) {
		// 	throw new ForbiddenException("non_initiator_cannot_change_letter_name");
		// }

		// The record detail endpoint intentionally omits the initiator from its
		// collaborators response. The initiator is nevertheless stored as a
		// collaborator automatically, so exclude that internal entry here before
		// comparing the list returned by the client.
		const initiatorCollaboratorIds = new Set(
			[draftRecord.initiatorId, draftRecord.delegateInitiatorId].filter(
				(id): id is string => Boolean(id),
			),
		);
		const existingCollabIds = (draftRecord.collaborators ?? [])
			.map((c) => c.employeePositionId)
			.filter((id) => !initiatorCollaboratorIds.has(id))
			.sort();
		const incomingCollabIds = [...(itemData.collaborators ?? [])].sort();
		const collaboratorsChanged =
			existingCollabIds.length !== incomingCollabIds.length ||
			existingCollabIds.some((id, i) => id !== incomingCollabIds[i]);
		if (collaboratorsChanged) {
			throw new ForbiddenException("non_initiator_cannot_change_collaborators");
		}
	}

	private checkDraftOrAdjustmentEditPermission(
		record: Record,
		user: TCurrentUser,
	): void {
		if (!canUserActAsRecordInitiator(record, user)) {
			throw new ForbiddenException(
				"only_initiator_can_edit_draft_or_adjustment_records",
			);
		}
	}

	private async checkTeamSignatureEditPermission(
		record: Record,
		user: TCurrentUser,
		manager?: EntityManager,
	): Promise<void> {
		const actorEmpPosId = user.employee.position.employeePositionId;
		const unitConfig = await this.getUnitConfiguration(record.unitId, manager);

		if (!unitConfig?.canRecordBeEditedByCollaborators) {
			throw new ForbiddenException(
				"record_cannot_be_edited_by_collaborators_in_team_review",
			);
		}

		// Current User must be a collaborator to edit during team review
		const isCollaborator = record.collaborators?.some(
			(c) => c.employeePositionId === actorEmpPosId,
		);
		if (!isCollaborator) {
			throw new ForbiddenException(
				"only_collaborators_can_edit_during_team_review",
			);
		}
	}

	private async checkTeamRejectedEditPermission(
		record: Record,
		user: TCurrentUser,
		manager?: EntityManager,
	): Promise<void> {
		const actorEmpPosId = user.employee.position.employeePositionId;
		const unitConfig = await this.getUnitConfiguration(record.unitId, manager);

		// If the record is rejected in team review, both initiator and collaborators can edit if allowed by unit configuration
		const isInitiator = canUserActAsRecordInitiator(record, user);
		const isCollaborator =
			unitConfig?.canRecordBeEditedByCollaborators &&
			record.collaborators?.some((c) => c.employeePositionId === actorEmpPosId);

		if (!isInitiator && !isCollaborator) {
			throw new ForbiddenException(
				"only_initiator_or_collaborators_can_edit_rejected_records",
			);
		}
	}

	private async checkSubmittedEditPermission(
		record: Record,
		user: TCurrentUser,
		manager?: EntityManager,
	): Promise<void> {
		const actorPosId = user.employee.position.id;
		const unitConfig = await this.getUnitConfiguration(record.unitId, manager);

		if (!unitConfig?.canRecordBeEditedOnWorkflow) {
			throw new ForbiddenException("record_cannot_be_edited_on_workflow");
		}

		// Only the actor of the current workflow step can edit the record when it's submitted
		const outgoing = record.outgoingInstances?.find(
			(o) => o.isCurrent && o.status === EOutgoingWorkflowStatus.ACTIVE,
		);

		if (!outgoing || outgoing.currentStepId !== actorPosId) {
			throw new ForbiddenException(
				"only_current_workflow_step_can_edit_submitted_record",
			);
		}
	}

	async canRegenerateRecord(recordId: string) {
		const record = await this.recordRepository.findOne({
			where: {
				id: recordId,
				content: {
					isCurrent: true,
				},
			},
			select: {
				id: true,
				recordTypeKey: true,
				isFinalLookGenerated: true,
			},
		});

		if (!record) throw new NotFoundException("record_not_found");

		return { canRegenerate: !record.isFinalLookGenerated };
	}

	async getRecordForPDFGeneration(id: string) {
		const record = await this.recordRepository.findOne({
			where: {
				id,
				content: {
					isCurrent: true,
				},
			},
			relations: {
				unit: {
					configuration: true,
				},
				content: {
					attachmentSeal: true,
					nonSmartReceivers: true,
					seal: true,
					header: true,
					footer: true,
					recordAttachments: true,
					receiverEmployees: {
						employeePosition: {
							employee: {
								user: true,
							},
						},
					},
					stamps: {
						stamp: true,
					},
					recordTagRecords: {
						recordTag: true,
					},
					receiverPositions: {
						position: true,
					},
					ccs: {
						position: true,
						unit: true,
						employeePosition: {
							employee: true,
						},
					},
					signatures: {
						recordCollaborator: true,
						signature: {
							employee: true,
						},
						delegator: {
							employee: true,
						},
					},
				},
				receivingUnits: {
					unit: true,
				},
				initiatorPosition: true,
				initiator: {
					employee: {
						user: true,
						signatures: true,
					},
					stamps: true,
				},
				collaborators: {
					employeePosition: true,
					user: true,
					recordSignature: {
						signature: true,
					},
				},
			},
		});

		if (!record) throw new NotFoundException("record_not_found");

		if (record.recordTypeKey === ERecordType.NON_SMART_USER) {
			throw new BadRequestException("non_smart_office_record_cannot_be_pdf");
		}

		console.log(`Record found for PDF generation: ${record.id}`);
		console.log({ recordSubject: record.content[0].subject });

		record.unit.footers = [record.content[0]?.footer];
		record.unit.headers = [record.content[0]?.header];
		record.unit.seals = record.content[0]?.seal
			? [record.content[0]?.seal]
			: [];

		record.collaborators = record.collaborators?.filter(
			(e) => e.signStatus === ESignStatus.SIGNED,
		);
		record.content[0].signatures = record.content?.[0].signatures?.filter(
			(s) =>
				!s.recordCollaborator ||
				s.recordCollaborator?.signStatus === ESignStatus.SIGNED,
		);
		return await Record.toPdfTemplate(record);
	}

	async getRecordsToBeDispatched(
		unitId: string,
		query: QueryParamsDto<Record>,
		recordQuery: RecordQueryParamsDto,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order ?? { submittedDate: "DESC" } },
		};

		const where = {
			statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
			unitId: unitId,
			content: {
				isCurrent: true,
				subject: recordQuery?.subject
					? ILike(`%${recordQuery.subject}%`)
					: undefined,
			},
			referenceNumber: recordQuery?.referenceNumber
				? ILike(`%${recordQuery.referenceNumber}%`)
				: undefined,
			outgoingInstances: {
				isCurrent: true,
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

		const [items, count] = await this.recordRepository.findAndCount({
			where,
			select: {
				id: true,
				referenceNumber: true,
				createdAt: true,
				updatedAt: true,
				submittedDate: true,
				amharicSubmittedDate: true,
				statusKey: true,
				recordTypeKey: true,
				outgoingInstances: {
					id: true,
					status: true,
					completedAt: true,
					amharicCompletedAt: true,
					completedBy: {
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

				initiator: {
					id: true,
					employee: {
						id: true,
						name: true,
					},
					position: {
						name: true,
						id: true,
					},
				},
				receivingUnits: {
					id: true,
					unit: {
						id: true,
						name: true,
					},
				},
				content: {
					id: true,
					subject: true,
					nonSmartOfficeReceivers: true,
					receiverPositions: {
						id: true,
						position: {
							id: true,
							name: true,
						},
					},
					receiverEmployees: {
						id: true,
						employeePosition: {
							id: true,
							employee: {
								id: true,
								name: true,
							},
						},
					},
				},
			},
			relations: {
				outgoingInstances: {
					completedBy: {
						employee: true,
						position: true,
					},
				},
				receivingUnits: {
					unit: true,
				},
				initiator: {
					employee: true,
					position: true,
				},
				content: {
					receiverPositions: {
						position: true,
					},
					receiverEmployees: {
						employeePosition: {
							employee: true,
						},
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

	async dispatchedRecords(
		unitId: string,
		query: QueryParamsDto<Record>,
		recordQuery: RecordQueryParamsDto,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order ?? { dispatchedDate: "DESC" } },
		};

		const where = {
			statusKey: RecordStatusLabel[ERecordStatus.DISPATCHED],
			unitId: unitId,
			content: {
				isCurrent: true,
				subject: recordQuery?.subject
					? ILike(`%${recordQuery.subject}%`)
					: undefined,
			},
			referenceNumber: recordQuery?.referenceNumber
				? ILike(`%${recordQuery.referenceNumber}%`)
				: undefined,
			outgoingInstances: {
				isCurrent: true,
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

		const [items, count] = await this.recordRepository.findAndCount({
			where,
			select: {
				id: true,
				referenceNumber: true,
				createdAt: true,
				updatedAt: true,
				submittedDate: true,
				amharicSubmittedDate: true,
				statusKey: true,
				initiationType: true,
				recordTypeKey: true,
				outgoingInstances: {
					id: true,
					dispatchedAt: true,
					dispatchedBy: {
						employee: {
							id: true,
							name: true,
						},
						position: {
							id: true,
							name: true,
						},
						id: true,
					},
				},
				initiator: {
					id: true,
					employee: {
						id: true,
						name: true,
					},
					position: {
						name: true,
						id: true,
					},
				},
				receivingUnits: {
					id: true,
					unit: {
						id: true,
						name: true,
					},
				},
				content: {
					id: true,
					subject: true,
					nonSmartOfficeReceivers: true,
					receiverPositions: {
						id: true,
						position: {
							id: true,
							name: true,
						},
					},
					receiverEmployees: {
						id: true,
						employeePosition: {
							id: true,
							employee: {
								id: true,
								name: true,
							},
						},
					},
				},
			},
			relations: {
				receivingUnits: {
					unit: true,
				},
				outgoingInstances: {
					dispatchedBy: {
						employee: true,
						position: true,
					},
				},
				initiator: {
					employee: true,
					position: true,
				},
				content: {
					receiverPositions: {
						position: true,
					},
					receiverEmployees: {
						employeePosition: {
							employee: true,
						},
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

	async updateRecordStatusOnDispatch(
		payload: {
			recordId: string;
			outgoingInstanceId: string;
			contentId: string;
			version: number;
			sealId: string;
			attachmentSealId: string;
			referenceNumber?: string;
		},
		user: TCurrentUser,
		manager: EntityManager,
	) {
		const now = new Date();
		await Promise.all([
			safeSave(
				manager.getRepository(Record),
				{ id: payload.recordId },
				{
					statusKey: RecordStatusLabel[ERecordStatus.DISPATCHED],
					referenceNumber: payload.referenceNumber,
					dispatchedDate: now,
					amharicDispatchedDate: await formatEthiopianDateAmharic(
						now.getTime(),
					),
				},
			),
			safeSave(
				manager.getRepository(RecordContent),
				{ id: payload.contentId },
				{
					sealId: payload.sealId,
					attachmentSealId: payload.attachmentSealId,
				},
			),
			manager.getRepository(OutgoingHistory).insert({
				action: ERecordWorkflowAction.DISPATCHED,
				employeePositionId: user.employee.position.isDelegate
					? user.employee.position.delegatorId
					: user.employee.position.employeePositionId,
				delegatorEmployeePositionId: user.employee.position.isDelegate
					? user.employee.position.employeePositionId
					: null,
				positionId: user.employee.position.id,
				outgoingInstanceId: payload?.outgoingInstanceId,
				recordContentId: payload.contentId,
				version: payload.version,
				recordId: payload.recordId,
			}),
		]);

		await this.approveDelegationsByLetterId(manager, payload.recordId);
	}

	async updateRecordStatusOnDirectRecordDispatch(
		payload: {
			recordId: string;
			outgoingInstanceId: string;
			contentId: string;
			version: number;
			signatureId: string;
			referenceNumber?: string;
		},
		user: TCurrentUser,
		isFromTeam: boolean,
		manager: EntityManager,
	) {
		const now = new Date();
		await Promise.all([
			safeSave(
				manager.getRepository(Record),
				{ id: payload.recordId },
				{
					statusKey: RecordStatusLabel[ERecordStatus.DISPATCHED],
					referenceNumber: payload.referenceNumber,
					dispatchedDate: now,
					amharicDispatchedDate: await formatEthiopianDateAmharic(
						now.getTime(),
					),
				},
			),
			isFromTeam
				? Promise.resolve()
				: manager.getRepository(RecordSignature).insert({
						recordContentId: payload.contentId,
						signatureId: payload.signatureId,
					}),
			manager.getRepository(OutgoingHistory).insert({
				action: ERecordWorkflowAction.DISPATCHED,
				employeePositionId: user.employee.position.employeePositionId,
				positionId: user.employee.position.id,
				outgoingInstanceId: payload?.outgoingInstanceId,
				recordContentId: payload.contentId,
				version: payload.version,
				recordId: payload.recordId,
			}),
		]);
	}

	async attachBankRecordStampAndSignature(
		manager: EntityManager,
		recordContentId: string,
		version: number,
		stampId?: string,
		signatureId?: string,
	) {
		await Promise.all([
			stampId
				? manager.getRepository(RecordStamp).insert({
						recordContentId,
						stampId,
						isDelegate: false,
						version,
					})
				: Promise.resolve(),
			signatureId
				? manager.getRepository(RecordSignature).insert({
						recordContentId,
						signatureId,
					})
				: Promise.resolve(),
		]);
	}

	private async approveDelegationsByLetterId(
		manager: EntityManager,
		recordId: string,
	) {
		const record = await manager.getRepository(Record).findOne({
			where: {
				id: recordId,
				content: {
					isCurrent: true,
				},
			},
			relations: {
				content: {
					recordTagRecords: {
						recordTag: true,
					},
				},
			},
			select: {
				id: true,
				content: {
					id: true,
					recordTagRecords: {
						id: true,
						recordTag: {
							id: true,
							key: true,
						},
					},
				},
			},
		});

		if (!record) {
			return;
		}

		const hasDelegationTag =
			record.content?.[0]?.recordTagRecords?.some(
				(rtr) => rtr.recordTag?.key === EDefaultRecordTag.DELEGATION,
			) ?? false;

		if (!hasDelegationTag) {
			return;
		}

		const delegations = await manager.getRepository(EmployeePosition).find({
			where: {
				delegationLetterId: recordId,
				status: EEmployeePositionStatus.PENDING,
				isCurrent: true,
			},
			relations: {
				employee: {
					user: true,
				},
				delegator: {
					employee: {
						user: true,
					},
				},
			},
			select: {
				id: true,
				employee: {
					id: true,
					userId: true,
					user: {
						id: true,
					},
				},
				delegator: {
					id: true,
					employee: {
						id: true,
						userId: true,
						user: {
							id: true,
						},
					},
				},
			},
		});

		if (!delegations.length) {
			return;
		}

		await manager.getRepository(EmployeePosition).update(
			{
				id: In(delegations.map((d) => d.id)),
			},
			{
				status: EEmployeePositionStatus.APPROVED,
			},
		);

		const userIds = new Set<string>();

		for (const delegation of delegations) {
			if (delegation.employee?.userId) {
				userIds.add(delegation.employee.userId);
			}
			if (delegation.delegator?.employee?.userId) {
				userIds.add(delegation.delegator.employee.userId);
			}
		}

		if (!userIds.size) {
			return;
		}

		await manager.getRepository(Session).delete({
			userId: In(Array.from(userIds)),
		});
	}

	async getRecordWithContentId(recordId: string, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository(Record)
			: this.recordRepository;

		return await repo.findOne({
			where: {
				id: recordId,
				content: {
					isCurrent: true,
				},
			},
			select: {
				id: true,
				statusKey: true,
				initiatorId: true,
				initiator: true,
				initiationType: true,
				recordTypeKey: true,
				submittedDate: true,
				metadata: true,
				recordPrefixId: true,
				preferredLanguage: true,
				referenceNumber: true,
				isCustomReferenceNumber: true,
				amharicSubmittedDate: true,
				receivingUnits: {
					id: true,
					unitId: true,
				},
				content: {
					receiverPositions: {
						id: true,
						positionId: true,
					},
					receiverEmployees: {
						id: true,
						employeePositionId: true,
						employeePosition: {
							id: true,
							employee: {
								id: true,
								userId: true,
							},
						},
					},
					version: true,
					id: true,
					isCurrent: true,
				},
				collaborators: {
					id: true,
					employeePositionId: true,
				},
				outgoingInstances: {
					id: true,
					status: true,
					currentStepId: true,
				},
				unit: {
					id: true,
					key: true,
					referenceNumberPrefix: true,
					configuration: {
						id: true,
						referenceNumberPrefix: true,
						referenceNumberCountFirst: true,
					},
				},
			},
			relations: {
				content: {
					receiverPositions: true,
					receiverEmployees: {
						employeePosition: {
							employee: true,
						},
					},
				},
				collaborators: true,
				receivingUnits: true,
				outgoingInstances: true,

				unit: {
					configuration: true,
					organization: true,
				},
				initiator: true,
			},
		});
	}

	async findUnitPrefix(unitId: string, manager: EntityManager) {
		return await manager.getRepository(Unit).findOne({
			where: {
				id: unitId,
			},
			relations: {
				organization: true,
				configuration: true,
			},
			select: {
				id: true,
				referenceNumberPrefix: true,
				configuration: {
					internalMemoReferenceNumberPrefix: true,
					externalReferenceNumberPrefix: true,
					referenceNumberCountFirst: true,
				},
			},
		});
	}

	async updateRecordCC(id: string, itemData: Partial<RecordCC>): Promise<any> {
		return await safeSave(
			this.dataSource.getRepository(RecordCC),
			{ id },
			itemData,
		);
	}

	async findUnitConfigurationByUnitId(unitId: string, manager?: EntityManager) {
		const repo = manager || this.dataSource;
		return await repo.getRepository(UnitConfiguration).findOne({
			where: {
				unitId,
			},
			select: {
				waitAllCollaboratorsBeforeAction: true,
			},
		});
	}

	async findUnitConfigurationWithAllFields(unitId: string) {
		return await this.dataSource.getRepository(UnitConfiguration).findOne({
			where: {
				unitId,
			},
		});
	}

	async hasApprovedDelegation(initiatorId: string): Promise<boolean> {
		const count = await this.recordRepository.count({
			where: {
				initiatorId,
				isDelegation: true,
				statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
			},
		});
		return count > 0;
	}
}
