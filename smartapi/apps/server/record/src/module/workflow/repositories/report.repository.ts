import { Injectable } from "@nestjs/common";
import {
	DataSource,
	MoreThanOrEqual,
	Not,
	Repository,
	Brackets,
	MoreThan,
} from "typeorm";
import { InjectRepository, InjectDataSource } from "@nestjs/typeorm";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	EMailBoxRecordStatus,
	EOutgoingWorkflowStatus,
} from "@/so/utils/enums/statuses/workflow-status.enum";
import { ESignStatus } from "@/so/utils/enums/statuses/sign-status.enum";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { FindRecordRepository } from "src/module/record/repositories/find-record.repository";
import { Record as RecordEntity } from "@/so/entities/record/record/record.entity";
import { RecordCollaborator } from "@/so/entities/record/record/record-collaborator.entity";
import {
	ERecordStatus,
	ENonSmartOfficeRecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import { Record as R } from "@/so/entities/record/record/record.entity";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import {
	ERecordWorkflowKind,
	ERequestFormSubmissionMode,
} from "@/so/utils/enums/statuses/request-form.enum";
import { RoDashboardQueryParamsDto } from "../dtos/report.dto";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";

@Injectable()
export class ReportRepository {
	constructor(
		@InjectRepository(OutgoingHistory)
		private readonly outgoingHistoryRepository: Repository<OutgoingHistory>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
		private readonly findRecordRepo: FindRecordRepository,
	) {}

	async getTabCounts(user: TCurrentUser) {
		const position = user.employee?.position;
		const empPositionId = position?.isDelegate
			? position?.delegatorId
			: position?.employeePositionId;
		const unitId = user.employee?.unitId;

		const [
			incoming,
			outgoing,
			approval,
			formProcessor,
			collaboration,
			pendingExternal,
			pendingInternal,
			dispatchedOutgoing,
			allIncoming,
		] = await Promise.all([
			this.getIncomingTabCount(empPositionId),
			this.dataSource
				.getRepository(R)
				.createQueryBuilder("record")
				.where("record.initiatorId = :empPositionId", { empPositionId })
				.getCount(),
			this.getApprovalTabCount(empPositionId, position?.id),
			this.getFormProcessorTabCounts(empPositionId, position?.id),
			this.getCollaborationTabCount(empPositionId),
			this.dataSource
				.getRepository(R)
				.createQueryBuilder("record")
				.where("record.statusKey = :statusKey", {
					statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
				})
				.andWhere("record.unitId = :unitId", { unitId })
				.andWhere("record.recordTypeKey IN (:...recordTypeKeys)", {
					recordTypeKeys: [
						ERecordType.EXTERNAL,
						ERecordType.BANK,
						ERecordType.BRANCH,
					],
				})
				.getCount(),
			this.getPendingInternalRecordBoxCount(unitId),
			this.dataSource
				.getRepository(R)
				.createQueryBuilder("record")
				.where("record.statusKey = :statusKey", {
					statusKey: RecordStatusLabel[ERecordStatus.DISPATCHED],
				})
				.andWhere("record.unitId = :unitId", { unitId })
				.andWhere("record.recordTypeKey IN (:...recordTypeKeys)", {
					recordTypeKeys: [
						ERecordType.INTERNAL,
						ERecordType.EXTERNAL,
						ERecordType.BRANCH,
						ERecordType.BANK,
					],
				})
				.getCount(),
			this.getAllIncomingTabCount(unitId),
		]);

		return {
			incoming,
			outgoing,
			approval,
			formProcessor,
			collaboration,
			pendingForDispatch: {
				external: pendingExternal,
				internal: pendingInternal,
			},
			dispatchedOutgoing,
			allIncoming,
		};
	}

	private async getIncomingTabCount(empPositionId: string) {
		const rows = await this.dataSource
			.getRepository(IncomingInstance)
			.createQueryBuilder("incoming")
			.select("incoming.isRead", "isRead")
			.addSelect("COUNT(*)", "count")
			.where("incoming.assigneeId = :empPositionId", { empPositionId })
			.groupBy("incoming.isRead")
			.getRawMany();

		const counts = { read: 0, unread: 0 };
		for (const row of rows) {
			counts[row.isRead ? "read" : "unread"] += Number(row.count);
		}
		return counts;
	}

	private async getApprovalTabCount(
		empPositionId: string,
		positionId: string,
	): Promise<number> {
		const qb = this.dataSource
			.getRepository(OutgoingHistory)
			.createQueryBuilder("outgoingHistory")
			.leftJoin("outgoingHistory.record", "record");

		this.findRecordRepo.applyMyApprovalHistoryFilter(qb, "outgoingHistory", {
			employeePositionId: empPositionId,
			positionId,
		});

		const row = await qb
			.andWhere("record.initiatorId <> :empPositionId", { empPositionId })
			.andWhere("record.recordTypeKey <> :directRecordKey", {
				directRecordKey: ERecordType.DIRECT,
			})
			.select("COUNT(DISTINCT outgoingHistory.recordId)", "count")
			.getRawOne<{ count: string }>();

		return Number(row?.count ?? 0);
	}

	/** Counts for the Form Processing workspace, scoped to the current user. */
	private async getFormProcessorTabCounts(
		empPositionId?: string,
		positionId?: string,
	): Promise<{
		toApprove: number;
		underReview: number;
		sent: number;
		approved: number;
		adjustment: number;
		rejected: number;
	}> {
		if (!empPositionId || !positionId) {
			return {
				toApprove: 0,
				underReview: 0,
				sent: 0,
				approved: 0,
				adjustment: 0,
				rejected: 0,
			};
		}

		const assigned = this.dataSource
			.getRepository(OutgoingInstance)
			.createQueryBuilder("outgoing")
			.innerJoin("outgoing.record", "record")
			.innerJoin("record.workflowDefinition", "workflowDefinition")
			.leftJoin("outgoing.currentStepDefinition", "currentStepDefinition")
			.where("outgoing.status = :status", {
				status: EOutgoingWorkflowStatus.ACTIVE,
			})
			.andWhere("record.workflowKind = :workflowKind", {
				workflowKind: ERecordWorkflowKind.REQUEST_FORM,
			})
			.andWhere("workflowDefinition.submissionMode = :submissionMode", {
				submissionMode: ERequestFormSubmissionMode.ATTACHMENT_ONLY,
			})
			.andWhere(
				new Brackets((sub) => {
					sub
						.where("outgoing.currentStepId = :positionId", { positionId })
						.orWhere("currentStepDefinition.positionId = :positionId", {
							positionId,
						});
				}),
			);

		const [toApprove, underReview, statusRows] = await Promise.all([
			assigned.clone().getCount(),
			assigned.clone().andWhere("outgoing.onReview = true").getCount(),
			this.dataSource
				.getRepository(R)
				.createQueryBuilder("record")
				.innerJoin("record.workflowDefinition", "workflowDefinition")
				.select("record.statusKey", "statusKey")
				.addSelect("COUNT(*)", "count")
				.where("record.workflowKind = :workflowKind", {
					workflowKind: ERecordWorkflowKind.REQUEST_FORM,
				})
				.andWhere("record.initiatorId = :empPositionId", { empPositionId })
				.andWhere("workflowDefinition.submissionMode = :submissionMode", {
					submissionMode: ERequestFormSubmissionMode.ATTACHMENT_ONLY,
				})
				.groupBy("record.statusKey")
				.getRawMany<{ statusKey: string; count: string }>(),
		]);

		const byStatus = new Map(
			statusRows.map((row) => [row.statusKey, Number(row.count)]),
		);
		return {
			toApprove,
			underReview,
			sent: byStatus.get(RecordStatusLabel[ERecordStatus.SUBMITTED]) ?? 0,
			approved: byStatus.get(RecordStatusLabel[ERecordStatus.APPROVED]) ?? 0,
			adjustment:
				(byStatus.get(RecordStatusLabel[ERecordStatus.ADJUSTMENT]) ?? 0) +
				(byStatus.get(RecordStatusLabel[ERecordStatus.RETURNED]) ?? 0),
			rejected: byStatus.get(RecordStatusLabel[ERecordStatus.REJECTED]) ?? 0,
		};
	}

	private async getCollaborationTabCount(empPositionId: string) {
		const rows = await this.dataSource
			.getRepository(RecordCollaborator)
			.createQueryBuilder("collab")
			.select("collab.signStatus", "signStatus")
			.addSelect("COUNT(*)", "count")
			.leftJoin("collab.record", "record")
			.leftJoin("record.status", "status")
			.where("collab.employeePositionId = :empPositionId", { empPositionId })
			.andWhere("status.status > :status", { status: ERecordStatus.DRAFT })
			.andWhere("record.initiatorId != :empPositionId", { empPositionId })
			.groupBy("collab.signStatus")
			.getRawMany();

		return this.toCountMap(Object.values(ESignStatus), rows, "signStatus");
	}

	private async getPendingInternalRecordBoxCount(unitId: string) {
		const rows = await this.dataSource
			.getRepository(RecordBox)
			.createQueryBuilder("recordBox")
			.select("recordBox.status", "status")
			.addSelect("COUNT(*)", "count")
			.where("recordBox.unitId = :unitId", { unitId })
			.andWhere("recordBox.recordTypeKey = :recordTypeKey", {
				recordTypeKey: ERecordType.INTERNAL,
			})
			.groupBy("recordBox.status")
			.getRawMany();

		return this.toCountMap(Object.values(EMailBoxRecordStatus), rows, "status");
	}

	private async getAllIncomingTabCount(unitId: string) {
		const rows = await this.dataSource
			.getRepository(R)
			.createQueryBuilder("record")
			.select("record.nonSmartOfficeRecordStatus", "nonSmartStatus")
			.addSelect("COUNT(*)", "count")
			.where("record.unitId = :unitId", { unitId })
			.andWhere("record.recordTypeKey IN (:...recordTypeKeys)", {
				recordTypeKeys: [
					ERecordType.NON_SMART_USER,
					ERecordType.EXTERNAL_NON_SMART_USER,
				],
			})
			.groupBy("record.nonSmartOfficeRecordStatus")
			.getRawMany();

		return this.toCountMap(
			Object.values(ENonSmartOfficeRecordStatus),
			rows,
			"nonSmartStatus",
		);
	}

	// zero-fills every enum member so the client never sees a missing key
	private toCountMap(
		keys: string[],
		rows: any[],
		keyColumn: string,
	): Record<string, number> {
		const counts: Record<string, number> = Object.fromEntries(
			keys.map((key) => [key, 0]),
		);
		for (const row of rows) {
			counts[row[keyColumn]] = Number(row.count);
		}
		return counts;
	}

	async getRecordBoxCount(
		user: TCurrentUser,
		roDashboardQuery: RoDashboardQueryParamsDto,
	) {
		const qb = this.dataSource
			.getRepository(RecordBox)
			.createQueryBuilder("recordBox")
			.leftJoin("recordBox.record", "record")
			.select("recordBox.status", "status")
			.addSelect("COUNT(*)", "count")
			.where("recordBox.unitId = :parentId", { parentId: user.employee.unitId })
			.andWhere("record.recordTypeKey = :recordType", {
				recordType: ERecordType.EXTERNAL,
			});

		// If fromDate exists → apply filter
		if (roDashboardQuery.fromDate) {
			qb.andWhere("recordBox.createdAt >= :fromDate", {
				fromDate: roDashboardQuery.fromDate,
			});
		}

		// If toDate exists → apply filter
		if (roDashboardQuery.toDate) {
			qb.andWhere("recordBox.createdAt <= :toDate", {
				toDate: roDashboardQuery.toDate,
			});
		}

		const recordBoxCount = await qb.groupBy("recordBox.status").getRawMany();

		const statusCountMap: Record<string, number> = {};
		for (const item of recordBoxCount) {
			statusCountMap[item.status] = Number(item.count);
		}
		return statusCountMap;
	}

	async getRecordCount(
		user: TCurrentUser,
		roDashboardQuery: RoDashboardQueryParamsDto,
	) {
		const recordBoxCountQB = this.dataSource
			.getRepository(R)
			.createQueryBuilder("record")
			.leftJoin("record.receivingUnits", "receivingUnits")
			.leftJoin("receivingUnits.unit", "unit")
			.leftJoinAndSelect("record.recordBoxes", "recordBox")
			.select("record.recordTypeKey", "recordTypeKey")
			.addSelect(
				"record.nonSmartOfficeRecordStatus",
				"nonSmartOfficeRecordStatus",
			)
			.addSelect('COUNT(DISTINCT ("record"."id"))', "count")
			.where(
				new Brackets((qb) => {
					qb.where("record.unitId = :unitId", {
						unitId: user.employee.unitId,
					}).orWhere("unit.id = :unitId", { unitId: user.employee.unitId });
				}),
			);

		if (roDashboardQuery.fromDate) {
			recordBoxCountQB.andWhere("record.createdAt >= :fromDate", {
				fromDate: roDashboardQuery.fromDate,
			});
		}

		if (roDashboardQuery.toDate) {
			recordBoxCountQB.andWhere("record.createdAt <= :toDate", {
				toDate: roDashboardQuery.toDate,
			});
		}

		const recordBoxCount = await recordBoxCountQB
			.groupBy("record.recordTypeKey")
			.addGroupBy("record.nonSmartOfficeRecordStatus")
			.getRawMany();

		const recordBoxCountMap: Record<string, Record<string, number>> = {};
		for (const row of recordBoxCount) {
			if (!recordBoxCountMap[`${row.recordTypeKey}`]) {
				recordBoxCountMap[`${row.recordTypeKey}`] = {};
			}
			recordBoxCountMap[`${row.recordTypeKey}`][
				row.nonSmartOfficeRecordStatus
			] = Number(row.count);
		}

		return recordBoxCountMap;
	}

	async getRODashboardReport(
		user: TCurrentUser,
		roDashboardQuery: RoDashboardQueryParamsDto,
	) {
		const [recordCount, outgoingInstanceCount, recordBoxCount]: [
			Record<string, Record<string, number>>,
			Record<string, number | Record<string, number>>,
			Record<string, number>,
		] = await Promise.all([
			this.getRecordCount(user, roDashboardQuery),
			this.getOutgoingInstanceCount(user, roDashboardQuery),
			this.getRecordBoxCount(user, roDashboardQuery),
		]);

		return {
			recordCount,
			outgoingInstanceCount,
			recordBoxCount,
		};
	}

	async getDashboardReport(user: TCurrentUser) {
		const [
			activeApprovalCount,
			statusCountMap,
			collaborationCount,
			outgoingHistoryCount,
			{ incomingStatusCountByEmployee, incomingStatusCountByPosition },
			incomingCCCounts,
			ccStatusCounts,
			forYourReferenceCCStatusCounts,
		]: [
			Record<string, number>,
			Record<string, number>,
			Record<string, number | Record<string, number>>,
			Record<string, number>,
			{
				incomingStatusCountByEmployee: Record<
					string,
					Record<string, number | Record<string, number>>
				>;
				incomingStatusCountByPosition: Record<
					string,
					Record<string, number | Record<string, number>>
				>;
			},
			Record<string, number>,
			Record<string, number>,
			Record<string, number>,
		] = await Promise.all([
			this.getWorkflowCount(user),
			this.getStatusCountByUser(user),
			this.getRecordCollaborationCount(user),
			this.getOutgoingHistoryCount(user),
			this.getIncomingStatusCounts(user),
			this.getIncomingCCCounts(user),
			this.getCCStatusCounts(user),
			this.getForYourReferenceCCStatusCounts(user),
		]);

		return {
			activeApprovalCount,
			outgoingRecordStatusCount: statusCountMap,
			approvalStatusCounts: outgoingHistoryCount,
			collaborationCount,
			incomingStatusCountByEmployee,
			incomingStatusCountByPosition,
			incomingCCCounts,
			ccStatusCounts,
			forYourReferenceCCStatusCounts,
		};
	}

	private async getOutgoingInstanceCount(
		user: TCurrentUser,
		roDashboardQuery: RoDashboardQueryParamsDto,
	) {
		const qb = this.dataSource
			.getRepository(R)
			.createQueryBuilder("record")
			.select("record.statusKey", "statusKey")
			.addSelect("COUNT(*)", "count")
			.addSelect("record.isUrgent", "isUrgent")
			.leftJoin("record.outgoingInstances", "outgoingInstances")
			.where("record.unitId = :unitId", { unitId: user.employee.unitId })
			.andWhere("record.recordTypeKey <> :recordTypeKey", {
				recordTypeKey: ERecordType.INTERNAL_MEMO,
			})
			.andWhere("outgoingInstances.isCurrent = :outgoingIsCurrent", {
				outgoingIsCurrent: true,
			});

		if (roDashboardQuery.fromDate) {
			qb.andWhere("record.dispatchedDate >= :fromDate", {
				fromDate: roDashboardQuery.fromDate,
			});
		}

		if (roDashboardQuery.toDate) {
			qb.andWhere("record.dispatchedDate <= :toDate", {
				toDate: roDashboardQuery.toDate,
			});
		}

		const outgoingInstanceCount = await qb
			.groupBy("record.statusKey")
			.addGroupBy("record.isUrgent")
			.getRawMany();
		const statusCountMap: Record<string, number | Record<string, number>> = {};
		for (const item of outgoingInstanceCount) {
			statusCountMap[item.statusKey] =
				((statusCountMap[item.statusKey] as number) || 0) + Number(item.count);
			if (item.isUrgent) {
				if (!statusCountMap.urgent) {
					statusCountMap.urgent = {};
				}
				statusCountMap.urgent[item.statusKey] = Number(item.count);
			}
		}
		return statusCountMap;
	}

	private async getIncomingCCCounts(
		user: TCurrentUser,
	): Promise<Record<string, number>> {
		const statusCountMap: Record<string, number> = {};
		const incomingInstanceCCCounts = await this.dataSource
			.getRepository(R)
			.createQueryBuilder("record")
			.select("ccs.hasSeen", "hasSeen")
			.addSelect("COUNT(*)", "count")
			.leftJoin("record.content", "content")
			.leftJoin("content.ccs", "ccs")
			.where(
				new Brackets((qb) => {
					qb.where(
						`record.statusKey = :dispatchedStatus
						 AND ccs.positionId = :positionId
						 AND ccs.employeePositionId IS NULL`,
						{
							dispatchedStatus: RecordStatusLabel[ERecordStatus.DISPATCHED],
							positionId: user.employee.position.id,
						},
					);

					qb.orWhere(
						`record.statusKey = :approvedStatus
						 AND record.recordTypeKey = :internalMemo
						 AND ccs.positionId = :positionId
						 AND ccs.employeePositionId IS NULL`,
						{
							approvedStatus: RecordStatusLabel[ERecordStatus.APPROVED],
							internalMemo: ERecordType.INTERNAL_MEMO,
							positionId: user.employee.position.id,
						},
					);
				}),
			)
			.groupBy("ccs.hasSeen")
			.getRawMany();
		for (const item of incomingInstanceCCCounts) {
			statusCountMap[item.hasSeen ? "Seen" : "Unseen"] = Number(item.count);
		}
		return statusCountMap;
	}

	private async getIncomingStatusCounts(user: TCurrentUser): Promise<{
		incomingStatusCountByEmployee: Record<
			string,
			Record<string, number | Record<string, number>>
		>;
		incomingStatusCountByPosition: Record<
			string,
			Record<string, number | Record<string, number>>
		>;
	}> {
		const [incomingStatusCountByPosition, incomingStatusCountByEmployee] =
			await Promise.all([
				this.getIncomingStatusCountByPosition(user),
				this.getIncomingStatusCountByEmployee(user),
			]);

		const statusCountMap: Record<
			string,
			Record<string, number | Record<string, number>>
		> = {};
		for (const row of incomingStatusCountByEmployee) {
			if (!statusCountMap[row.recordTypeKey]) {
				statusCountMap[row.recordTypeKey] = {};
			}
			statusCountMap[row.recordTypeKey][row.status] =
				((statusCountMap[row.recordTypeKey][row.status] as number) || 0) +
				Number(row.count);
			if (row.isUrgent) {
				if (!statusCountMap[row.recordTypeKey].urgent) {
					statusCountMap[row.recordTypeKey].urgent = {};
				}
				statusCountMap[row.recordTypeKey].urgent[row.status] = Number(
					row.count,
				);
			}
		}

		const incomingStatusCountByPositionMap: Record<
			string,
			Record<string, number | Record<string, number>>
		> = {};
		for (const row of incomingStatusCountByPosition) {
			if (!incomingStatusCountByPositionMap[row.recordTypeKey]) {
				incomingStatusCountByPositionMap[row.recordTypeKey] = {};
			}
			incomingStatusCountByPositionMap[row.recordTypeKey][row.status] =
				((incomingStatusCountByPositionMap[row.recordTypeKey][
					row.status
				] as number) || 0) + Number(row.count);
			if (row.isUrgent) {
				if (!incomingStatusCountByPositionMap[row.recordTypeKey].urgent) {
					incomingStatusCountByPositionMap[row.recordTypeKey].urgent = {};
				}
				incomingStatusCountByPositionMap[row.recordTypeKey].urgent[row.status] =
					Number(row.count);
			}
		}

		return {
			incomingStatusCountByEmployee: statusCountMap,
			incomingStatusCountByPosition: incomingStatusCountByPositionMap,
		};
	}

	private async getIncomingStatusCountByPosition(
		user: TCurrentUser,
	): Promise<any[]> {
		let qb = this.dataSource
			.getRepository(IncomingInstance)
			.createQueryBuilder("incoming")
			.select("incoming.status", "status")
			.addSelect("record.recordTypeKey", "recordTypeKey")
			.addSelect("COUNT(*)", "count")
			.addSelect("record.isUrgent", "isUrgent")
			.leftJoin("incoming.record", "record")
			.where("incoming.assigneePositionId = :positionId", {
				positionId: user.employee.position.id,
			})
			.andWhere("incoming.assigneeId IS NULL");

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

		return qb
			.groupBy("incoming.status")
			.addGroupBy("record.recordTypeKey")
			.addGroupBy("record.isUrgent")
			.getRawMany();
	}

	private async getIncomingStatusCountByEmployee(
		user: TCurrentUser,
	): Promise<any[]> {
		let qb = this.dataSource
			.getRepository(IncomingInstance)
			.createQueryBuilder("incoming")
			.select("incoming.status", "status")
			.addSelect("record.isUrgent", "isUrgent")
			.addSelect("record.recordTypeKey", "recordTypeKey")
			.addSelect("COUNT(*)", "count")
			.leftJoin("incoming.record", "record")
			.where("incoming.assigneeId = :positionId", {
				positionId: user.employee.position.employeePositionId,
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

		return qb
			.groupBy("incoming.status")
			.addGroupBy("record.recordTypeKey")
			.addGroupBy("record.isUrgent")
			.getRawMany();
	}

	private async getOutgoingHistoryCount(user: TCurrentUser) {
		const statusCountMap: Record<string, number> = {};
		const qb = this.dataSource
			.getRepository(OutgoingHistory)
			.createQueryBuilder("history")
			.select("history.action", "action")
			.addSelect("COUNT(*)", "count")
			.where("history.positionId = :positionId", {
				positionId: user.employee.position.id,
			});

		if (user.employee?.position?.isDelegate) {
			if (user.employee?.position?.delegationStartDate) {
				qb.andWhere("history.createdAt >= :delegationStartDate", {
					delegationStartDate: user.employee.position.delegationStartDate,
				});
			}
			if (user.employee?.position?.delegationDeadline) {
				qb.andWhere("history.createdAt <= :delegationEndDate", {
					delegationEndDate: user.employee.position.delegationDeadline,
				});
			}

			const outgoingHistoryCounts = await qb
				.groupBy("history.action")
				.getRawMany();

			for (const item of outgoingHistoryCounts) {
				statusCountMap[item.action] = Number(item.count);
			}
			return statusCountMap;
		}
	}

	private async getRecordCollaborationCount(user: TCurrentUser) {
		const qb = this.dataSource
			.getRepository(RecordCollaborator)
			.createQueryBuilder("collab")
			.select("collab.signStatus", "signStatus")
			.addSelect("record.isUrgent", "isUrgent")
			.addSelect("COUNT(*)", "count")
			.leftJoin("collab.record", "record")
			.leftJoin("record.status", "status")
			.where("collab.employeePositionId = :positionId", {
				positionId: user.employee.position.employeePositionId,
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

		const rows = await qb
			.andWhere("status.status > :status", { status: ERecordStatus.DRAFT })
			.andWhere("record.initiatorId != :initiatorId", {
				initiatorId: user.employee.position.employeePositionId,
			})
			.groupBy("collab.signStatus")
			.addGroupBy("record.isUrgent")
			.getRawMany();

		const statusCountMap: Record<string, number | Record<string, number>> = {};
		for (const row of rows) {
			statusCountMap[row.signStatus] =
				((statusCountMap[row.signStatus] as number) || 0) + Number(row.count);
			if (row.isUrgent) {
				if (!statusCountMap.urgent) {
					statusCountMap.urgent = {};
				}
				statusCountMap.urgent[row.signStatus] = Number(row.count);
			}
		}
		return statusCountMap;
	}

	private async getWorkflowCount(user: TCurrentUser) {
		const qb = this.dataSource
			.getRepository(OutgoingInstance)
			.createQueryBuilder("outgoing")
			.select("record.isUrgent", "isUrgent")
			.addSelect("COUNT(*)", "count")
			.innerJoin("outgoing.record", "record");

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

		qb.where("outgoing.currentStepId = :positionId", {
			positionId: user.employee.position.id,
		}).andWhere("outgoing.status = :status", {
			status: EOutgoingWorkflowStatus.ACTIVE,
		});

		const workflowCount = await qb.groupBy("record.isUrgent").getRawMany();

		const statusCountMap: Record<string, number> = {};
		for (const item of workflowCount) {
			statusCountMap[
				item.isUrgent ? "myUrgentWorkflowsCount" : "myNotUrgentWorkflowsCount"
			] = Number(item.count);
		}
		return statusCountMap;
	}

	private async getStatusCountByUser(user: TCurrentUser) {
		const qb = this.dataSource
			.getRepository(RecordEntity)
			.createQueryBuilder("record");

		this.findRecordRepo.applyUserFilters(user, qb);

		const statusCounts = await qb
			.select("record.status", "status")
			.addSelect("COUNT(*)", "count")
			.groupBy("record.status")
			.getRawMany();

		const statusCountMap: Record<string, number> = {};
		for (const item of statusCounts) {
			statusCountMap[item.status] = Number(item.count);
		}
		return statusCountMap;
	}

	private async getCCStatusCounts(
		user: TCurrentUser,
	): Promise<Record<string, number>> {
		let qb = this.dataSource
			.getRepository(RecordContent)
			.createQueryBuilder("content")
			.select("COUNT(*)", "count")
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

		const result = await qb.getRawOne();
		return { ccCount: Number(result?.count || 0) };
	}

	private async getForYourReferenceCCStatusCounts(
		user: TCurrentUser,
	): Promise<Record<string, number>> {
		let qb = this.dataSource
			.getRepository(RecordContent)
			.createQueryBuilder("content")
			.select("COUNT(*)", "count")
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

		const result = await qb.getRawOne();
		return { forYourReferenceCount: Number(result?.count || 0) };
	}
}
