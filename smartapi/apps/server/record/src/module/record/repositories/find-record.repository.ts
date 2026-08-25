import { Injectable } from "@nestjs/common";
import { Brackets, DataSource, SelectQueryBuilder } from "typeorm";
import { InjectDataSource } from "@nestjs/typeorm";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Record as R } from "@/so/entities/record/record/record.entity";
import {
	EAttachmentOnlyListMode,
	MyUnitBoxRecordQueryParamsDto,
	RecordQueryParamsDto,
} from "../dtos/record-query.dto";
import {
	ERecordWorkflowKind,
	ERequestFormStepAction,
	ERequestFormSubmissionMode,
} from "@/so/utils/enums/statuses/request-form.enum";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import {
	ERecordInitiatorRole,
	ERecordType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import { EIncomingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { RecordCollaborator } from "@/so/entities/record/record/record-collaborator.entity";
import { RecordCollaboratorQueryParamsDto } from "../dtos/record-collaborator.dto";

@Injectable()
export class FindRecordRepository {
	constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

	// Common query builder setup for R entity (with configurable initiator)
	private createRecordQueryBuilder() {
		const qb = this.dataSource
			.getRepository(R)
			.createQueryBuilder("record")
			.leftJoinAndSelect("record.content", "content")
			.leftJoinAndSelect("content.receiverPositions", "receiverPositions")
			.leftJoinAndSelect("receiverPositions.position", "receiverPosition")
			.leftJoinAndSelect("content.receiverEmployees", "receiverEmployees")
			.leftJoinAndSelect(
				"receiverEmployees.employeePosition",
				"receiverEmployeePosition",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.employee",
				"receiverEmployee",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.position",
				"receiverEmpPosition",
			)
			.leftJoinAndSelect("record.receivingUnits", "receivingUnits")
			.leftJoinAndSelect("receivingUnits.unit", "unit")
			.leftJoinAndSelect("record.initiator", "initiator")
			.leftJoinAndSelect("initiator.unit", "initiatorUnit")
			.leftJoinAndSelect("initiator.employee", "initiatorEmployee")
			.leftJoinAndSelect("initiator.position", "initiatorPosition")
			.leftJoinAndSelect("content.nonSmartReceivers", "nonSmartReceivers")
			.andWhere("content.isCurrent = :isCurrent", { isCurrent: true });

		return qb;
	}

	// Common query builder setup for RecordBox entity
	private createRecordBoxQueryBuilder() {
		return this.dataSource
			.getRepository(RecordBox)
			.createQueryBuilder("recordBox")
			.leftJoinAndSelect("recordBox.record", "record")
			.leftJoinAndSelect("record.initiator", "initiator")
			.leftJoinAndSelect("initiator.employee", "initiatorEmployee")
			.leftJoinAndSelect("initiator.position", "initiatorPosition")
			.leftJoinAndSelect("initiator.unit", "initiatorUnit")
			.leftJoinAndSelect("record.content", "content")
			.leftJoinAndSelect("content.receiverEmployees", "receiverEmployees")
			.leftJoinAndSelect("record.receivingUnits", "receivingUnits")
			.leftJoinAndSelect("receivingUnits.unit", "unit")
			.leftJoinAndSelect(
				"receiverEmployees.employeePosition",
				"receiverEmployeePosition",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.employee",
				"receiverEmployee",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.position",
				"receiverEmpPosition",
			)
			.leftJoinAndSelect("content.receiverPositions", "receiverPositions")
			.leftJoinAndSelect("receiverPositions.position", "receiverPosition")
			.andWhere("content.isCurrent = :isCurrent", { isCurrent: true });
	}

	private createCollaboratorQueryBuilder() {
		return this.dataSource
			.getRepository(RecordCollaborator)
			.createQueryBuilder("recordCollaborator")
			.leftJoinAndSelect("recordCollaborator.record", "record")
			.leftJoinAndSelect("record.initiator", "initiator")
			.leftJoinAndSelect("record.content", "content")
			.leftJoinAndSelect("record.status", "status")
			.leftJoinAndSelect("content.receiverEmployees", "receiverEmployees")
			.leftJoinAndSelect("record.receivingUnits", "receivingUnits")
			.leftJoinAndSelect("receivingUnits.unit", "unit")
			.leftJoinAndSelect(
				"receiverEmployees.employeePosition",
				"receiverEmployeePosition",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.employee",
				"receiverEmployee",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.position",
				"receiverEmpPosition",
			)
			.leftJoinAndSelect("content.receiverPositions", "receiverPositions")
			.leftJoinAndSelect("receiverPositions.position", "receiverPosition")
			.andWhere("content.isCurrent = :isCurrent", { isCurrent: true });
	}

	// Common query builder setup for OutgoingHistory entity
	private createOutgoingHistoryQueryBuilder() {
		return this.dataSource
			.getRepository(OutgoingHistory)
			.createQueryBuilder("outgoingHistory")
			.leftJoinAndSelect("outgoingHistory.employeePosition", "employeePosition")
			.leftJoinAndSelect("employeePosition.employee", "employee")
			.leftJoinAndSelect("employeePosition.position", "position")
			.leftJoinAndSelect(
				"outgoingHistory.delegatedEmployeePosition",
				"delegatedEmployeePosition",
			)
			.leftJoinAndSelect(
				"delegatedEmployeePosition.employee",
				"delegatedEmployee",
			)
			.leftJoinAndSelect(
				"delegatedEmployeePosition.position",
				"delegatedPosition",
			)
			.leftJoinAndSelect("outgoingHistory.recordContent", "content")
			.leftJoinAndSelect("content.receiverEmployees", "receiverEmployees")
			.leftJoinAndSelect(
				"receiverEmployees.employeePosition",
				"receiverEmployeePosition",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.employee",
				"receiverEmployee",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.position",
				"receiverEmpPosition",
			)
			.leftJoinAndSelect("content.receiverPositions", "receiverPositions")
			.leftJoinAndSelect("receiverPositions.position", "receiverPosition")
			.leftJoinAndSelect("content.record", "record")
			.leftJoinAndSelect("record.receivingUnits", "receivingUnits")
			.leftJoinAndSelect("receivingUnits.unit", "unit")
			.leftJoinAndSelect("record.initiator", "initiator")
			.leftJoinAndSelect("initiator.employee", "initiatorEmployee")
			.leftJoinAndSelect("initiator.position", "initiatorPosition")
			.leftJoinAndSelect("initiator.unit", "initiatorUnit");
	}

	applyMyApprovalHistoryFilter(
		queryBuilder: SelectQueryBuilder<any>,
		alias: string,
		params: {
			employeePositionId: string;
			positionId: string;
			action?: ERecordWorkflowAction;
		},
	) {
		const { employeePositionId, positionId, action } = params;
		return queryBuilder.andWhere(
			new Brackets((qb) => {
				qb.where(
					new Brackets((subQb) => {
						subQb
							.where(`${alias}.employeePositionId = :employeePositionId`, {
								employeePositionId,
							})
							.andWhere(`${alias}.isCurrent = :isCurrent`, { isCurrent: true });

						if (action)
							subQb
								.andWhere(`${alias}.action = :action`, { action })
								.andWhere(`${alias}.isCurrent = :isCurrent`, {
									isCurrent: true,
								});
					}),
				)
					.orWhere(
						new Brackets((subQb) => {
							subQb
								.where(
									`${alias}.employeePositionId IS NULL AND ${alias}.positionId = :positionId`,
									{ positionId },
								)
								.andWhere(`${alias}.isCurrent = :isCurrent`, {
									isCurrent: true,
								});
							if (action)
								subQb
									.andWhere(`${alias}.action = :action`, { action })
									.andWhere(`${alias}.isCurrent = :isCurrent`, {
										isCurrent: true,
									});
						}),
					)
					.orWhere(
						new Brackets((subQb) => {
							subQb
								.where(
									`${alias}.delegatorEmployeePositionId = :employeePositionId`,
									{ employeePositionId },
								)
								.andWhere(`${alias}.isCurrent = :isCurrent`, {
									isCurrent: true,
								});
							if (action)
								subQb
									.andWhere(`${alias}.action = :action`, { action })
									.andWhere(`${alias}.isCurrent = :isCurrent`, {
										isCurrent: true,
									});
						}),
					);
			}),
		);
	}

	private createRecordMyApprovalsV2QueryBuilder() {
		return this.dataSource
			.getRepository(R)
			.createQueryBuilder("record")
			.innerJoinAndSelect("record.outgoingHistories", "outgoingHistory")
			.leftJoinAndSelect(
				"record.content",
				"content",
				"content.isCurrent = :isCurrent",
				{ isCurrent: true },
			)
			.leftJoinAndSelect("content.receiverEmployees", "receiverEmployees")
			.leftJoinAndSelect(
				"receiverEmployees.employeePosition",
				"receiverEmployeePosition",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.employee",
				"receiverEmployee",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.position",
				"receiverEmpPosition",
			)
			.leftJoinAndSelect("content.receiverPositions", "receiverPositions")
			.leftJoinAndSelect("receiverPositions.position", "receiverPosition")
			.leftJoinAndSelect("record.receivingUnits", "receivingUnits")
			.leftJoinAndSelect("receivingUnits.unit", "unit")
			.leftJoinAndSelect("record.initiator", "initiator")
			.leftJoinAndSelect("initiator.employee", "initiatorEmployee")
			.leftJoinAndSelect("initiator.position", "initiatorPosition")
			.leftJoinAndSelect("outgoingHistory.employeePosition", "employeePosition")
			.leftJoinAndSelect("employeePosition.employee", "employee")
			.leftJoinAndSelect("employeePosition.position", "position")
			.leftJoinAndSelect(
				"outgoingHistory.delegatedEmployeePosition",
				"delegatedEmployeePosition",
			)
			.leftJoinAndSelect(
				"delegatedEmployeePosition.employee",
				"delegatedEmployee",
			)
			.leftJoinAndSelect(
				"delegatedEmployeePosition.position",
				"delegatedPosition",
			);
	}

	private selectRecordMyApprovalsV2Fields(queryBuilder: SelectQueryBuilder<R>) {
		this.ensureWorkflowDefinitionJoin(queryBuilder);
		return queryBuilder.select([
			"outgoingHistory.isCurrent",
			"outgoingHistory.createdAt",
			"outgoingHistory.amharicCreatedAt",
			"outgoingHistory.updatedAt",
			"outgoingHistory.id",
			"outgoingHistory.action",
			"outgoingHistory.version",
			"outgoingHistory.comment",
			"employeePosition.id",
			"position.id",
			"position.name",
			"employee.id",
			"employee.name",
			"delegatedEmployeePosition.id",
			"delegatedPosition.id",
			"delegatedPosition.name",
			"delegatedEmployee.id",
			"delegatedEmployee.name",
			"content.id",
			"content.subject",
			"content.nonSmartOfficeReceivers",
			"receiverEmployees.id",
			"receiverEmployeePosition.id",
			"receiverEmployee.id",
			"receiverEmployee.name",
			"receiverEmpPosition.id",
			"receiverEmpPosition.name",
			"receiverPositions.id",
			"receiverPosition.id",
			"receiverPosition.name",
			"record.id",
			"record.updatedAt",
			"record.createdAt",
			"record.amharicCreatedAt",
			"record.statusKey",
			"record.isCustomReferenceNumber",
			"record.isLocked",
			"record.isSecured",
			"record.isUrgent",
			"record.referenceNumber",
			"record.recordTypeKey",
			"record.letterName",
			"record.isDelegation",
			"record.workflowKind",
			"record.requestTypeKey",
			"record.workflowDefinitionId",
			"record.isRequestFormAttachmentShell",
			"record.requestFormHandoffAt",
			"workflowDefinition.id",
			"workflowDefinition.submissionMode",
			"workflowDefinition.completionMode",
			"workflowDefinition.requestTypeKey",
			"receivingUnits.id",
			"unit.id",
			"unit.name",
			"initiator.id",
			"initiatorEmployee.id",
			"initiatorEmployee.name",
			"initiatorPosition.id",
			"initiatorPosition.name",
		]);
	}

	private applyMyIncomingInstanceFilter(
		queryBuilder: SelectQueryBuilder<any>,
		alias: string,
		params: {
			positionId: string;
			empPositionId?: string;
			onlyLatest?: boolean;
			status?: EIncomingWorkflowStatus;
		},
	) {
		const { positionId, empPositionId, status, onlyLatest = true } = params;
		return queryBuilder.andWhere(
			new Brackets((qb) => {
				qb.where(
					new Brackets((subQb) => {
						subQb
							.where(`${alias}.assigneePositionId = :positionId`, {
								positionId,
							})
							.andWhere(`${alias}.assigneeId IS NULL`);

						if (onlyLatest)
							subQb.andWhere(`${alias}.isLatest = :isLatest`, {
								isLatest: true,
							});

						if (status) {
							subQb.andWhere(`${alias}.status = :status`, { status });
							if (onlyLatest)
								subQb.andWhere(`${alias}.isLatest = :isLatest`, {
									isLatest: true,
								});
						}
					}),
				).orWhere(
					new Brackets((subQb) => {
						if (positionId && empPositionId) {
							subQb
								.where(`${alias}.assigneePositionId = :positionId`, {
									positionId,
								})
								.andWhere(`${alias}.assigneeId = :empPositionId`, {
									empPositionId,
								});
							if (onlyLatest)
								subQb.andWhere(`${alias}.isLatest = :isLatest`, {
									isLatest: true,
								});
						} else if (positionId) {
							subQb.where(`${alias}.assigneePositionId = :positionId`, {
								positionId,
							});
							if (onlyLatest)
								subQb.andWhere(`${alias}.isLatest = :isLatest`, {
									isLatest: true,
								});
						} else if (empPositionId) {
							subQb.where(`${alias}.assigneeId = :empPositionId`, {
								empPositionId,
							});

							if (onlyLatest)
								subQb.andWhere(`${alias}.isLatest = :isLatest`, {
									isLatest: true,
								});
						}

						if (status) {
							subQb.andWhere(`${alias}.status = :status`, { status });

							if (onlyLatest)
								subQb.andWhere(`${alias}.isLatest = :isLatest`, {
									isLatest: true,
								});
						}
					}),
				);
			}),
		);
	}

	private applyMyIncomingInstancePayloadFilters(
		queryBuilder: SelectQueryBuilder<any>,
		payload: {
			recordTypeKey?: ERecordType[];
			recordQuery: RecordQueryParamsDto;
			user: TCurrentUser;
		},
		instanceAlias = "incomingInstance",
	) {
		if (payload.user?.employee?.position?.isDelegate) {
			if (payload.user?.employee?.position?.delegationStartDate) {
				queryBuilder.andWhere(
					`${instanceAlias}.createdAt >= :delegationStartDate`,
					{
						delegationStartDate:
							payload.user.employee.position.delegationStartDate,
					},
				);
			}
			if (payload.user?.employee?.position?.delegationDeadline) {
				queryBuilder.andWhere(
					`${instanceAlias}.createdAt <= :delegationEndDate`,
					{
						delegationEndDate:
							payload.user.employee.position.delegationDeadline,
					},
				);
			}
		}

		if (payload.recordTypeKey) {
			if (
				Array.isArray(payload.recordTypeKey) &&
				payload.recordTypeKey.length
			) {
				queryBuilder.andWhere("record.recordTypeKey IN (:...recordTypes)", {
					recordTypes: payload.recordTypeKey,
				});
			} else if (typeof payload.recordTypeKey === "string") {
				queryBuilder.andWhere("record.recordTypeKey = :recordType", {
					recordType: payload.recordTypeKey,
				});
			}
		}

		this.addCommonFilters(
			queryBuilder,
			payload.recordQuery,
			"incomingInstance.status",
		);
	}

	private createRecordMyInboxV2QueryBuilder() {
		return this.dataSource
			.getRepository(R)
			.createQueryBuilder("record")
			.innerJoinAndSelect("record.incomingInstances", "incomingInstance")
			.leftJoinAndSelect(
				"record.content",
				"content",
				"content.isCurrent = :isCurrent",
				{ isCurrent: true },
			)
			.leftJoinAndSelect("record.initiator", "initiator")
			.leftJoinAndSelect("initiator.position", "initiatorPosition")
			.leftJoinAndSelect("initiator.employee", "initiatorEmployee")
			.leftJoinAndSelect("initiator.unit", "initiatorUnit")
			.leftJoinAndSelect("initiatorUnit.organization", "organization")
			.leftJoinAndSelect(
				"incomingInstance.assigneePosition",
				"assigneePosition",
			)
			.leftJoinAndSelect("incomingInstance.assigner", "assigner")
			.leftJoinAndSelect("assigner.employee", "assignerEmployee")
			.leftJoinAndSelect("incomingInstance.assignee", "assignee")
			.leftJoinAndSelect("assignee.employee", "assigneeEmp")
			.leftJoinAndSelect(
				"incomingInstance.delegateAssignee",
				"delegateAssignee",
			)
			.leftJoinAndSelect(
				"delegateAssignee.employee",
				"delegateAsigneeEmployee",
			);
	}

	private selectRecordMyInboxV2Fields(queryBuilder: SelectQueryBuilder<R>) {
		return queryBuilder.select([
			"record.id",
			"record.updatedAt",
			"record.createdAt",
			"record.initiationType",
			"record.dispatchedDate",
			"record.amharicDispatchedDate",
			"record.recordTypeKey",
			"record.letterNumber",
			"record.referenceNumber",
			"record.metadata",
			"record.isLocked",
			"record.isSecured",
			"record.isCustomReferenceNumber",
			"record.letterName",
			"record.isUrgent",
			"record.isDelegation",
			"initiator.id",
			"initiatorEmployee.id",
			"initiatorEmployee.name",
			"initiatorPosition.id",
			"initiatorPosition.name",
			"initiatorUnit.id",
			"initiatorUnit.name",
			"organization.id",
			"organization.name",
			"content.id",
			"content.subject",
			"incomingInstance.id",
			"incomingInstance.isRead",
			"incomingInstance.amharicCreatedAt",
			"incomingInstance.createdAt",
			"incomingInstance.status",
			"incomingInstance.comment",
			"incomingInstance.latestRemarkAt",
			"incomingInstance.isLatest",
			"incomingInstance.repliedAt",
			"incomingInstance.amharicRepliedAt",
			"incomingInstance.respondedAt",
			"incomingInstance.amharicRespondedAt",
			"incomingInstance.reassignAt",
			"incomingInstance.amharicReassignedAt",
			"assigneePosition.id",
			"assigneePosition.name",
			"assigner.id",
			"assignerEmployee.id",
			"assignerEmployee.name",
			"assigneeEmp.id",
			"assigneeEmp.name",
			"assignee.id",
			"delegateAssignee.id",
			"delegateAsigneeEmployee.id",
			"delegateAsigneeEmployee.name",
		]);
	}

	// Common method to add filters to query builder
	public addCommonFilters(
		queryBuilder: SelectQueryBuilder<any>,
		recordQuery?: RecordQueryParamsDto,
		recordStatusFilter = "record.statusKey",
	) {
		if (recordQuery?.subject) {
			queryBuilder.andWhere("content.subject ILIKE :subject", {
				subject: `%${recordQuery.subject}%`,
			});
		}

		if (recordQuery?.letterName) {
			queryBuilder.andWhere("record.letterName ILIKE :letterName", {
				letterName: `%${recordQuery.letterName}%`,
			});
		}

		if (recordQuery?.referenceNumber) {
			queryBuilder.andWhere("record.referenceNumber ILIKE :referenceNumber", {
				referenceNumber: `%${recordQuery.referenceNumber}%`,
			});
		}

		if (recordQuery?.recordTypeKey) {
			queryBuilder.andWhere("record.recordTypeKey = :recordTypeKey", {
				recordTypeKey: recordQuery.recordTypeKey,
			});
		}

		if (recordQuery?.letterNumber) {
			queryBuilder.andWhere("record.letterNumber ILIKE :letterNumber", {
				letterNumber: `%${recordQuery.letterNumber}%`,
			});
		}

		if (recordQuery?.status) {
			queryBuilder.andWhere(`${recordStatusFilter} = :status`, {
				status: recordQuery.status,
			});
		}

		// Date range conditions
		if (recordQuery?.fromCreatedAt && recordQuery?.toCreatedAt) {
			queryBuilder.andWhere("record.createdAt BETWEEN :from AND :to", {
				from: new Date(recordQuery.fromCreatedAt),
				to: new Date(recordQuery.toCreatedAt),
			});
		} else if (recordQuery?.fromCreatedAt) {
			queryBuilder.andWhere("record.createdAt >= :from", {
				from: new Date(recordQuery.fromCreatedAt),
			});
		} else if (recordQuery?.toCreatedAt) {
			queryBuilder.andWhere("record.createdAt <= :to", {
				to: new Date(recordQuery.toCreatedAt),
			});
		}

		if (recordQuery?.fromUpdatedAt && recordQuery?.toUpdatedAt) {
			queryBuilder.andWhere("record.updatedAt BETWEEN :from AND :to", {
				from: new Date(recordQuery.fromUpdatedAt),
				to: new Date(recordQuery.toUpdatedAt),
			});
		} else if (recordQuery?.fromUpdatedAt) {
			queryBuilder.andWhere("record.updatedAt >= :from", {
				from: new Date(recordQuery.fromUpdatedAt),
			});
		} else if (recordQuery?.toUpdatedAt) {
			queryBuilder.andWhere("record.updatedAt <= :to", {
				to: new Date(recordQuery.toUpdatedAt),
			});
		}

		if (recordQuery?.fromApprovedAt && recordQuery?.toApprovedAt) {
			queryBuilder.andWhere("record.approvedDate BETWEEN :from AND :to", {
				from: new Date(recordQuery.fromApprovedAt),
				to: new Date(recordQuery.toApprovedAt),
			});
		} else if (recordQuery?.fromApprovedAt) {
			queryBuilder.andWhere("record.approvedDate >= :from", {
				from: new Date(recordQuery.fromApprovedAt),
			});
		} else if (recordQuery?.toApprovedAt) {
			queryBuilder.andWhere("record.approvedDate <= :to", {
				to: new Date(recordQuery.toApprovedAt),
			});
		}
		if (recordQuery?.fromSubmittedAt && recordQuery?.toSubmittedAt) {
			queryBuilder.andWhere("record.submittedDate BETWEEN :from AND :to", {
				from: new Date(recordQuery.fromSubmittedAt),
				to: new Date(recordQuery.toSubmittedAt),
			});
		} else if (recordQuery?.fromSubmittedAt) {
			queryBuilder.andWhere("record.submittedDate >= :from", {
				from: new Date(recordQuery.fromSubmittedAt),
			});
		} else if (recordQuery?.toSubmittedAt) {
			queryBuilder.andWhere("record.submittedDate <= :to", {
				to: new Date(recordQuery.toSubmittedAt),
			});
		}
		if (recordQuery?.fromDispatchedDate && recordQuery?.toDispatchedDate) {
			queryBuilder.andWhere("record.dispatchedDate BETWEEN :from AND :to", {
				from: new Date(recordQuery.fromDispatchedDate),
				to: new Date(recordQuery.toDispatchedDate),
			});
		} else if (recordQuery?.fromDispatchedDate) {
			queryBuilder.andWhere("record.dispatchedDate >= :from", {
				from: new Date(recordQuery.fromDispatchedDate),
			});
		} else if (recordQuery?.toDispatchedDate) {
			queryBuilder.andWhere("record.dispatchedDate <= :to", {
				to: new Date(recordQuery.toDispatchedDate),
			});
		}

		if (recordQuery?.sendingPosition) {
			queryBuilder.andWhere(
				new Brackets((qb) => {
					qb.where(`"initiatorPosition"."name"->>'am' ILIKE :sendingPosition`, {
						sendingPosition: `%${recordQuery.sendingPosition}%`,
					}).orWhere(
						`"initiatorPosition"."name"->>'en' ILIKE :sendingPosition`,
						{
							sendingPosition: `%${recordQuery.sendingPosition}%`,
						},
					);
				}),
			);
		}

		if (recordQuery?.sendingEmployee) {
			queryBuilder.andWhere(
				new Brackets((qb) => {
					qb.where(`"initiatorEmployee"."name"->>'am' ILIKE :sendingEmployee`, {
						sendingEmployee: `%${recordQuery.sendingEmployee}%`,
					}).orWhere(
						`"initiatorEmployee"."name"->>'en' ILIKE :sendingEmployee`,
						{
							sendingEmployee: `%${recordQuery.sendingEmployee}%`,
						},
					);
				}),
			);
		}

		if (recordQuery?.receiverUnit) {
			queryBuilder.andWhere(
				new Brackets((qb) => {
					qb.where(`"unit"."name"->>'am' ILIKE :receiverUnit`, {
						receiverUnit: `%${recordQuery.receiverUnit}%`,
					})
						.orWhere(`"unit"."name"->>'en' ILIKE :receiverUnit`, {
							receiverUnit: `%${recordQuery.receiverUnit}%`,
						})
						.orWhere(
							`array_to_string(content.nonSmartOfficeReceivers, ' ') ILIKE :receiverUnit`,
							{ receiverUnit: `%${recordQuery.receiverUnit}%` },
						);
				}),
			);
		}

		if (recordQuery?.receiverUnits) {
			const terms = recordQuery.receiverUnits
				.split(",")
				.map((s) => s.trim())
				.filter(Boolean);
			if (terms.length) {
				queryBuilder.andWhere(
					new Brackets((outer) => {
						for (let i = 0; i < terms.length; i++) {
							const paramKey = `receiverUnitsSearch${i}`;
							const pattern = `%${terms[i]}%`;
							const termBracket = new Brackets((qb) => {
								qb.where(`"unit"."name"->>'am' ILIKE :${paramKey}`, {
									[paramKey]: pattern,
								})
									.orWhere(`"unit"."name"->>'en' ILIKE :${paramKey}`, {
										[paramKey]: pattern,
									})
									.orWhere(
										`array_to_string(content.nonSmartOfficeReceivers, ' ') ILIKE :${paramKey}`,
										{ [paramKey]: pattern },
									);
							});
							if (i === 0) {
								outer.where(termBracket);
							} else {
								outer.orWhere(termBracket);
							}
						}
					}),
				);
			}
		}

		if (recordQuery?.isUrgent != null) {
			queryBuilder.andWhere(`"record"."is_urgent" = :isUrgent`, {
				isUrgent: recordQuery.isUrgent,
			});
		}

		this.applyAttachmentOnlyModeFilter(queryBuilder, recordQuery);

		return queryBuilder;
	}

	/**
	 * Join workflow definition (if needed) and filter attachment-only request forms.
	 * Default when omitted: exclude — letter tabs hide attachment_only forms.
	 */
	public applyAttachmentOnlyModeFilter(
		queryBuilder: SelectQueryBuilder<any>,
		recordQuery?: Pick<RecordQueryParamsDto, "attachmentOnlyMode"> | null,
	) {
		const mode =
			recordQuery?.attachmentOnlyMode ?? EAttachmentOnlyListMode.EXCLUDE;
		if (mode === EAttachmentOnlyListMode.ALL) {
			this.ensureWorkflowDefinitionJoin(queryBuilder);
			return queryBuilder;
		}

		this.ensureWorkflowDefinitionJoin(queryBuilder);

		if (mode === EAttachmentOnlyListMode.ONLY) {
			queryBuilder.andWhere(
				"record.workflowKind = :attachmentOnlyWorkflowKind",
				{
					attachmentOnlyWorkflowKind: ERecordWorkflowKind.REQUEST_FORM,
				},
			);
			queryBuilder.andWhere(
				"workflowDefinition.submissionMode = :attachmentOnlySubmissionMode",
				{
					attachmentOnlySubmissionMode:
						ERequestFormSubmissionMode.ATTACHMENT_ONLY,
				},
			);
			return queryBuilder;
		}

		// exclude (default)
		queryBuilder.andWhere(
			"workflowDefinition.submissionMode IS DISTINCT FROM :attachmentOnlySubmissionMode",
			{
				attachmentOnlySubmissionMode:
					ERequestFormSubmissionMode.ATTACHMENT_ONLY,
			},
		);
		return queryBuilder;
	}

	public ensureWorkflowDefinitionJoin(queryBuilder: SelectQueryBuilder<any>) {
		const hasAlias = queryBuilder.expressionMap.aliases.some(
			(alias) => alias.name === "workflowDefinition",
		);
		if (!hasAlias) {
			queryBuilder.leftJoinAndSelect(
				"record.workflowDefinition",
				"workflowDefinition",
			);
		}
		return queryBuilder;
	}

	// Common method to add receiver filters
	public addReceiverFilters(
		queryBuilder: SelectQueryBuilder<any>,
		recordQuery: RecordQueryParamsDto,
	) {
		if (recordQuery?.receiverEmployee) {
			queryBuilder.andWhere(
				new Brackets((qb) => {
					qb.where(`"receiverEmployee"."name"->>'am' ILIKE :receiverEmployee`, {
						receiverEmployee: `%${recordQuery.receiverEmployee}%`,
					}).orWhere(
						`"receiverEmployee"."name"->>'en' ILIKE :receiverEmployee`,
						{
							receiverEmployee: `%${recordQuery.receiverEmployee}%`,
						},
					);
				}),
			);
		}

		if (recordQuery?.receiverPosition) {
			queryBuilder.andWhere(
				new Brackets((qb) => {
					qb.where(`"receiverPosition"."name"->>'am' ILIKE :receiverPosition`, {
						receiverPosition: `%${recordQuery.receiverPosition}%`,
					}).orWhere(
						`"receiverPosition"."name"->>'en' ILIKE :receiverPosition`,
						{
							receiverPosition: `%${recordQuery.receiverPosition}%`,
						},
					);
				}),
			);
		}

		if (recordQuery?.receiver) {
			queryBuilder.andWhere(
				new Brackets((qb2) => {
					qb2
						.where(`"receiverEmployee"."name"->>'en' ILIKE :receiver`, {
							receiver: `%${recordQuery?.receiver}%`,
						})
						.orWhere(`"receiverEmployee"."name"->>'am' ILIKE :receiver`, {
							receiver: `%${recordQuery?.receiver}%`,
						})
						.orWhere(`"receiverPosition".name->>'en' ILIKE :receiver`, {
							receiver: `%${recordQuery?.receiver}%`,
						})
						.orWhere(`"receiverPosition".name->>'am' ILIKE :receiver`, {
							receiver: `%${recordQuery?.receiver}%`,
						})
						.orWhere(`"unit".name->>'en' ILIKE :receiver`, {
							receiver: `%${recordQuery?.receiver}%`,
						})
						.orWhere(`"unit".name->>'am' ILIKE :receiver`, {
							receiver: `%${recordQuery?.receiver}%`,
						})
						.orWhere(`"nonSmartReceivers"."name" ILIKE :receiver`, {
							receiver: `%${recordQuery?.receiver}%`,
						});
				}),
			);
		}

		if (recordQuery?.nonSmartReceiverName) {
			queryBuilder.andWhere(
				`"nonSmartReceivers"."name" ILIKE :nonSmartReceiverName`,
				{
					nonSmartReceiverName: `%${recordQuery.nonSmartReceiverName}%`,
				},
			);
		}

		return queryBuilder;
	}

	private async getDistinctRecordCount(
		queryBuilder: SelectQueryBuilder<R>,
	): Promise<number> {
		const countQuery = queryBuilder.clone();
		countQuery.expressionMap.orderBys = {};
		countQuery.skip(undefined);
		countQuery.take(undefined);
		const row = await countQuery
			.select("COUNT(DISTINCT record.id)", "count")
			.getRawOne<{ count: string }>();
		return Number(row?.count ?? 0);
	}

	// Common method to add pagination and ordering
	private addPaginationAndOrdering(
		queryBuilder: SelectQueryBuilder<any>,
		query: { skip?: number; take?: number; order?: any },
		alias: string,
		defaultOrder: Record<string, "ASC" | "DESC"> = { createdAt: "DESC" },
	) {
		// Ordering
		const order:
			| {
					[column: string]: {
						direction: "ASC" | "DESC";
						nulls: "LAST" | "FIRST";
					};
			  }
			| string =
			query.order && Object.keys(query.order).length > 0
				? query.order
				: defaultOrder;
		for (const [key, value] of Object.entries(order)) {
			if (typeof value === "string") {
				queryBuilder.addOrderBy(
					key.includes(".") ? key : `${alias}.${key}`,
					value as "ASC" | "DESC",
				);
			} else {
				queryBuilder.addOrderBy(
					key.includes(".") ? key : `${alias}.${key}`,
					value.direction,
					value.nulls === "LAST" ? "NULLS LAST" : "NULLS FIRST",
				);
			}
		}

		// Pagination
		if (query.skip !== undefined) queryBuilder.skip(query.skip);
		if (query.take !== undefined) queryBuilder.take(query.take);

		return queryBuilder;
	}

	async findMigratedRecords(
		unitId: string,
		queryDto: QueryParamsDto<R>,
		recordQuery: RecordQueryParamsDto,
	) {
		const queryBuilder = this.createRecordQueryBuilder();
		queryBuilder.andWhere("record.unit_id = :unitId", { unitId });
		this.addCommonFilters(queryBuilder, recordQuery);
		this.addReceiverFilters(queryBuilder, recordQuery);
		this.selectRecordFields(queryBuilder);
		this.addPaginationAndOrdering(queryBuilder, queryDto, "record");

		const [items, count] = await queryBuilder.getManyAndCount();
		console.log("Completed findRecords query.");
		return { count, items };
	}
	// Common select fields for R entity
	private selectRecordFields(queryBuilder: SelectQueryBuilder<R>) {
		this.ensureWorkflowDefinitionJoin(queryBuilder);
		queryBuilder.select([
			"record.id",
			"record.statusKey",
			"record.createdAt",
			"record.amharicCreatedAt",
			"record.updatedAt",
			"record.initiationType",
			"record.initiatorId",
			"record.isDelegation",
			"record.isSecured",
			"record.isLocked",
			"record.isUrgent",
			"record.preferredLanguage",
			"record.submittedDate",
			"record.amharicSubmittedDate",
			"record.approvedDate",
			"record.amharicApprovedDate",
			"record.dispatchedDate",
			"record.amharicDispatchedDate",
			"record.recordTypeKey",
			"record.isMigrated",
			"record.referenceNumber",
			"record.letterNumber",
			"record.letterName",
			"record.inReplyToId",
			"record.inReplyToIncomingInstanceId",
			"record.workflowKind",
			"record.requestTypeKey",
			"record.workflowDefinitionId",
			"record.isRequestFormAttachmentShell",
			"record.requestFormHandoffAt",
			"workflowDefinition.id",
			"workflowDefinition.submissionMode",
			"workflowDefinition.completionMode",
			"workflowDefinition.requestTypeKey",
			"receivingUnits.id",
			"unit.id",
			"unit.name",
			"unit.key",
			"content.id",
			"content.subject",
			"nonSmartReceivers.id",
			"nonSmartReceivers.name",
			"nonSmartReceivers.isCc",
			"receiverPositions.id",
			"receiverPosition.id",
			"receiverPosition.name",
			"receiverEmployees.id",
			"receiverEmployee.id",
			"receiverEmployee.name",
			"receiverEmployeePosition.id",
			"receiverEmpPosition.id",
			"receiverEmpPosition.name",
			"initiator.id",
			"initiatorEmployee.id",
			"initiatorEmployee.name",
			"initiatorPosition.id",
			"initiatorPosition.name",
		]);

		return queryBuilder;
	}

	// Common select fields for RecordBox entity
	private selectRecordBoxFields(queryBuilder: SelectQueryBuilder<RecordBox>) {
		return queryBuilder.select([
			"recordBox.createdAt",
			"recordBox.amharicCreatedAt",
			"recordBox.updatedAt",
			"recordBox.id",
			"recordBox.status",
			"recordBox.remark",
			"recordBox.receiverROStatus",
			"recordBox.recordType",
			"record.id",
			"record.isDelegation",
			"record.statusKey",
			"record.createdAt",
			"record.amharicCreatedAt",
			"record.updatedAt",
			"record.referenceNumber",
			"record.letterNumber",
			"record.recordTypeKey",
			"record.metadata",
			"record.dispatchedDate",
			"record.amharicDispatchedDate",
			"record.letterName",
			"initiator.id",
			"initiatorEmployee.id",
			"initiatorEmployee.name",
			"initiatorPosition.id",
			"initiatorPosition.name",
			"initiatorUnit.id",
			"initiatorUnit.name",
			"unit.id",
			"unit.name",
			"content.id",
			"content.subject",
			"receiverEmployees.id",
			"receiverEmployeePosition.id",
			"receiverEmployee.id",
			"receiverEmployee.name",
			"receiverEmpPosition.id",
			"receiverEmpPosition.name",
			"receiverPositions.id",
			"receiverPosition.id",
			"receiverPosition.name",
		]);
	}

	private selectRecordCollaboratorFields(
		queryBuilder: SelectQueryBuilder<RecordCollaborator>,
	) {
		return queryBuilder.select([
			"recordCollaborator.createdAt",
			"recordCollaborator.amharicCreatedAt",
			"recordCollaborator.signedAt",
			"recordCollaborator.amharicSignedAt",
			"recordCollaborator.updatedAt",
			"recordCollaborator.id",
			"recordCollaborator.signStatus",
			"recordCollaborator.employeePositionId",
			"record.id",
			"record.statusKey",
			"record.createdAt",
			"record.amharicCreatedAt",
			"record.updatedAt",
			"record.isDelegation",
			"record.referenceNumber",
			"record.letterNumber",
			"record.recordTypeKey",
			"record.metadata",
			"record.dispatchedDate",
			"record.amharicDispatchedDate",
			"record.letterName",
			"content.id",
			"content.subject",
			"content.nonSmartOfficeReceivers",
			"receiverEmployees.id",
			"receiverEmployeePosition.id",
			"receiverEmployee.id",
			"receiverEmployee.name",
			"receiverEmpPosition.id",
			"receiverEmpPosition.name",
			"receiverPositions.id",
			"receiverPosition.id",
			"receiverPosition.name",
		]);
	}

	// Common select fields for OutgoingHistory entity
	private selectOutgoingHistoryFields(
		queryBuilder: SelectQueryBuilder<OutgoingHistory>,
	) {
		return queryBuilder.select([
			"outgoingHistory.createdAt",
			"outgoingHistory.amharicCreatedAt",
			"outgoingHistory.updatedAt",
			"outgoingHistory.id",
			"outgoingHistory.action",
			"outgoingHistory.version",
			"outgoingHistory.comment",
			"employeePosition.id",
			"position.id",
			"position.name",
			"employee.id",
			"employee.name",
			"delegatedEmployeePosition.id",
			"delegatedPosition.id",
			"delegatedPosition.name",
			"delegatedEmployee.id",
			"delegatedEmployee.name",
			"content.id",
			"content.subject",
			"content.nonSmartOfficeReceivers",
			"content.recordId",
			"receiverEmployees.id",
			"receiverEmployeePosition.id",
			"receiverEmployee.id",
			"receiverEmployee.name",
			"receiverEmpPosition.id",
			"receiverEmpPosition.name",
			"receiverPositions.id",
			"receiverPosition.id",
			"receiverPosition.name",
			"record.id",
			"record.updatedAt",
			"record.createdAt",
			"record.amharicCreatedAt",
			"record.statusKey",
			"record.referenceNumber",
			"record.recordTypeKey",
			"record.letterName",
			"record.isDelegation",
			"receivingUnits.id",
			"unit.id",
			"unit.name",
			"initiator.id",
			"initiatorEmployee.id",
			"initiatorEmployee.name",
			"initiatorPosition.id",
			"initiatorPosition.name",
		]);
	}

	async findRecords(
		queryDto: QueryParamsDto<R>,
		recordQuery: RecordQueryParamsDto,
	): Promise<any> {
		console.log("Starting findRecords query...");
		const queryBuilder = this.createRecordQueryBuilder();
		this.addCommonFilters(queryBuilder, recordQuery);
		this.addReceiverFilters(queryBuilder, recordQuery);
		this.selectRecordFields(queryBuilder);
		this.addPaginationAndOrdering(queryBuilder, queryDto, "record");

		const [items, count] = await queryBuilder.getManyAndCount();
		console.log("Completed findRecords query.");
		return { count, items };
	}

	async findRecordsOnRecordBox(
		parentId: string,
		query: QueryParamsDto<RecordBox>,
		recordQuery: MyUnitBoxRecordQueryParamsDto,
	): Promise<{ count: number; items: RecordBox[] }> {
		const queryBuilder = this.createRecordBoxQueryBuilder()
			.where("recordBox.unitId = :parentId", { parentId })
			.andWhere("record.recordTypeKey = :recordType", {
				recordType: ERecordType.EXTERNAL,
			});

		this.addCommonFilters(queryBuilder, recordQuery);
		if (recordQuery?.recordBoxStatus) {
			queryBuilder.andWhere("recordBox.status = :status", {
				status: recordQuery.recordBoxStatus,
			});
		}
		this.addReceiverFilters(queryBuilder, recordQuery);
		this.selectRecordBoxFields(queryBuilder);
		this.addPaginationAndOrdering(queryBuilder, query, "recordBox");

		const [items, count] = await queryBuilder.getManyAndCount();
		return { count, items };
	}

	async findRecordsOnCollaboration(
		employeePositionId: string,
		query: QueryParamsDto<RecordCollaborator>,
		recordQuery: RecordCollaboratorQueryParamsDto,
	): Promise<{ count: number; items: RecordCollaborator[] }> {
		const queryBuilder = this.createCollaboratorQueryBuilder()
			.where("recordCollaborator.employeePositionId = :employeePositionId", {
				employeePositionId,
			})
			.andWhere("status.status > :status", {
				status: ERecordStatus.DRAFT,
			})
			.andWhere("record.initiatorId != :initiatorId", {
				initiatorId: employeePositionId,
			});

		if (recordQuery.signStatus) {
			queryBuilder.andWhere("recordCollaborator.signStatus = :signStatus", {
				signStatus: recordQuery.signStatus,
			});
		}
		this.addCommonFilters(queryBuilder, recordQuery);
		this.addReceiverFilters(queryBuilder, recordQuery);
		this.selectRecordCollaboratorFields(queryBuilder);
		this.addPaginationAndOrdering(queryBuilder, query, "recordCollaborator");

		const [items, count] = await queryBuilder.getManyAndCount();
		return { count, items };
	}

	async findMyApprovedRecords(
		employeePositionId: string,
		positionId: string,
		queryObj?: QueryParamsDto<OutgoingHistory>,
		action?: ERecordWorkflowAction,
		recordQuery?: RecordQueryParamsDto,
	) {
		const queryBuilder = this.createOutgoingHistoryQueryBuilder();
		this.applyMyApprovalHistoryFilter(queryBuilder, "outgoingHistory", {
			employeePositionId,
			positionId,
			action,
		});
		queryBuilder
			.andWhere("record.initiatorId <> :employeePositionId", {
				employeePositionId,
			})
			.andWhere("record.recordTypeKey <> :directRecordKey", {
				directRecordKey: ERecordType.DIRECT,
			});

		this.addCommonFilters(queryBuilder, recordQuery);
		this.addReceiverFilters(queryBuilder, recordQuery);
		this.selectOutgoingHistoryFields(queryBuilder);
		this.addPaginationAndOrdering(
			queryBuilder,
			queryObj || {},
			"outgoingHistory",
		);

		const [items, count] = await queryBuilder.getManyAndCount();
		return { count, items };
	}

	async findMyApprovedRecordsV2(
		employeePositionId: string,
		positionId: string,
		queryObj?: QueryParamsDto<R>,
		action?: ERecordWorkflowAction,
		recordQuery?: RecordQueryParamsDto,
	) {
		const queryBuilder = this.createRecordMyApprovalsV2QueryBuilder();

		this.applyMyApprovalHistoryFilter(queryBuilder, "outgoingHistory", {
			employeePositionId,
			positionId,
			action,
		});
		queryBuilder
			.andWhere("record.initiatorId <> :employeePositionId", {
				employeePositionId,
			})
			.andWhere("record.recordTypeKey <> :directRecordKey", {
				directRecordKey: ERecordType.DIRECT,
			});

		this.addCommonFilters(queryBuilder, recordQuery);
		this.addReceiverFilters(queryBuilder, recordQuery);

		const count = await this.getDistinctRecordCount(queryBuilder);

		this.selectRecordMyApprovalsV2Fields(queryBuilder);
		this.addPaginationAndOrdering(queryBuilder, queryObj || {}, "record");

		const items = await queryBuilder.getMany();
		return { count, items };
	}

	async findMyOutgoingHistoriesForRecord(
		recordId: string,
		employeePositionId: string,
		positionId: string,
		queryObj?: QueryParamsDto<OutgoingHistory>,
	) {
		const queryBuilder = this.createOutgoingHistoryQueryBuilder().where(
			"outgoingHistory.recordId = :recordId",
			{ recordId },
		);
		this.applyMyApprovalHistoryFilter(queryBuilder, "outgoingHistory", {
			employeePositionId,
			positionId,
		});
		this.selectOutgoingHistoryFields(queryBuilder);
		this.addPaginationAndOrdering(
			queryBuilder,
			queryObj || {},
			"outgoingHistory",
			{ createdAt: "DESC" },
		);

		const [items, count] = await queryBuilder.getManyAndCount();
		return { count, items };
	}

	async getMyIncomingInstances(payload: {
		positionId: string;
		empPositionId?: string;
		recordQuery: RecordQueryParamsDto;
		recordTypeKey?: ERecordType[];
		query: QueryParamsDto<IncomingInstance>;
		status?: EIncomingWorkflowStatus;
		user: TCurrentUser;
	}): Promise<{ count: number; items: IncomingInstance[] }> {
		const queryBuilder = this.createIncomingInstanceRecordQuery();

		queryBuilder.where("content.isCurrent = :isCurrent", { isCurrent: true });
		this.applyMyIncomingInstanceFilter(queryBuilder, "incomingInstance", {
			positionId: payload.positionId,
			empPositionId: payload.empPositionId,
			status: payload.status,
			onlyLatest: true,
		});
		this.applyMyIncomingInstancePayloadFilters(queryBuilder, payload);

		this.selectIncomingInstanceFields(queryBuilder);
		this.addPaginationAndOrdering(queryBuilder, payload.query, "record", {
			updatedAt: "DESC",
		});

		const [items, count] = await queryBuilder.getManyAndCount();
		return { count, items };
	}

	async getMyIncomingInstancesV2(payload: {
		positionId: string;
		empPositionId?: string;
		recordQuery: RecordQueryParamsDto;
		recordTypeKey?: ERecordType[];
		query: QueryParamsDto<R>;
		status?: EIncomingWorkflowStatus;
		user: TCurrentUser;
	}): Promise<{ count: number; items: R[] }> {
		const queryBuilder = this.createRecordMyInboxV2QueryBuilder();

		this.applyMyIncomingInstanceFilter(queryBuilder, "incomingInstance", {
			positionId: payload.positionId,
			empPositionId: payload.empPositionId,
			status: payload.status,
			onlyLatest: false,
		});
		this.applyMyIncomingInstancePayloadFilters(queryBuilder, payload);

		const count = await this.getDistinctRecordCount(queryBuilder);

		this.selectRecordMyInboxV2Fields(queryBuilder);
		this.addPaginationAndOrdering(queryBuilder, payload.query, "record", {
			updatedAt: "DESC",
		});

		const items = await queryBuilder.getMany();
		return { count, items };
	}

	async findMyCompletedRecords(
		user: TCurrentUser,
		queryObj: QueryParamsDto<R>,
		recordQuery: RecordQueryParamsDto,
	) {
		const employeePositionId = user.employee.position.employeePositionId;
		const positionId = user.employee.position.id;

		const qb = this.createRecordQueryBuilder();

		// Left join outgoing histories to check for approval
		qb.leftJoin("record.outgoingHistories", "outgoingHistory");

		const targetAction = recordQuery.action;

		// Filter for records completed/dispatched and initiated by the user OR approved/acted on by the user in history
		qb.andWhere(
			new Brackets((sub) => {
				if (targetAction) {
					sub.where(
						"outgoingHistory.employeePositionId = :employeePositionId AND outgoingHistory.action = :targetAction",
						{
							employeePositionId,
							targetAction,
						},
					);
					if (targetAction === ERecordWorkflowAction.APPROVE) {
						sub.andWhere("record.statusKey IN (:...approvedStatuses)", {
							approvedStatuses: [
								RecordStatusLabel[ERecordStatus.APPROVED],
								RecordStatusLabel[ERecordStatus.DISPATCHED],
							],
						});
					} else if (targetAction === ERecordWorkflowAction.REJECT) {
						sub.andWhere("record.statusKey = :rejectedStatus", {
							rejectedStatus: RecordStatusLabel[ERecordStatus.REJECTED],
						});
					} else if (targetAction === ERecordWorkflowAction.SEND_BACK) {
						sub.andWhere("record.statusKey = :returnedStatus", {
							returnedStatus: RecordStatusLabel[ERecordStatus.RETURNED],
						});
					}
				} else {
					sub
						.where(
							new Brackets((subInitiated) => {
								subInitiated
									.where("record.initiatorPositionId = :positionId", {
										positionId,
									})
									.andWhere("record.statusKey IN (:...completedStatuses)", {
										completedStatuses: [
											RecordStatusLabel[ERecordStatus.APPROVED],
											RecordStatusLabel[ERecordStatus.DISPATCHED],
										],
									});
							}),
						)
						.orWhere(
							"outgoingHistory.employeePositionId = :employeePositionId AND outgoingHistory.action = :defaultAction",
							{
								employeePositionId,
								defaultAction: ERecordWorkflowAction.APPROVE,
							},
						);
				}
			}),
		);

		// Exclude direct records
		qb.andWhere("record.recordTypeKey <> :directRecordKey", {
			directRecordKey: ERecordType.DIRECT,
		});

		this.addCommonFilters(qb, recordQuery);
		this.addReceiverFilters(qb, recordQuery);

		const count = await this.getDistinctRecordCount(qb);

		this.addPaginationAndOrdering(qb, queryObj, "record");

		const items = await qb.getMany();
		return { count, items };
	}

	private selectIncomingInstanceFields(
		queryBuilder: SelectQueryBuilder<IncomingInstance>,
	) {
		queryBuilder.select([
			"incomingInstance.id",
			"incomingInstance.isRead",
			"incomingInstance.amharicCreatedAt",
			"incomingInstance.createdAt",
			"incomingInstance.status",
			"incomingInstance.comment",
			"incomingInstance.repliedAt",
			"incomingInstance.amharicRepliedAt",
			"incomingInstance.respondedAt",
			"incomingInstance.amharicRespondedAt",
			"incomingInstance.reassignAt",
			"incomingInstance.amharicReassignedAt",
			"record.id",
			"record.initiationType",
			"record.dispatchedDate",
			"record.amharicDispatchedDate",
			"record.recordTypeKey",
			"record.letterNumber",
			"record.referenceNumber",
			"record.metadata",
			"record.letterName",
			"record.isUrgent",
			"record.isLocked",
			"record.isSecured",
			"record.createdAt",
			"record.updatedAt",
			"record.isDelegation",
			"initiator.id",
			"initiatorEmployee.id",
			"initiatorEmployee.name",
			"initiatorPosition.id",
			"initiatorPosition.name",
			"initiatorUnit.id",
			"initiatorUnit.name",
			"organization.id",
			"organization.name",
			"content.id",
			"content.subject",
			"assigneePosition.id",
			"assigneePosition.name",
			"assigner.id",
			"assignerEmployee.id",
			"assignerEmployee.name",
			"delegator.id",
			"delegatedEmployee.id",
			"delegatedEmployee.name",
			"childAssignments.id",
			"childAssignments.latestRemarkAt",
		]);
	}

	private createIncomingInstanceRecordQuery() {
		return this.dataSource
			.getRepository(IncomingInstance)
			.createQueryBuilder("incomingInstance")
			.leftJoinAndSelect("incomingInstance.record", "record")
			.leftJoinAndSelect("record.content", "content")
			.leftJoinAndSelect("record.initiator", "initiator")
			.leftJoinAndSelect("initiator.position", "initiatorPosition")
			.leftJoinAndSelect("initiator.employee", "initiatorEmployee")
			.leftJoinAndSelect("initiator.unit", "initiatorUnit")
			.leftJoinAndSelect("initiatorUnit.organization", "organization")
			.leftJoinAndSelect(
				"incomingInstance.assigneePosition",
				"assigneePosition",
			)
			.leftJoinAndSelect("incomingInstance.assigner", "assigner")
			.leftJoinAndSelect(
				"incomingInstance.childAssignments",
				"childAssignments",
			)
			.leftJoinAndSelect("assigner.employee", "assignerEmployee")
			.leftJoinAndSelect("assigner.delegator", "delegator")
			.leftJoinAndSelect("delegator.employee", "delegatedEmployee");
	}

	async findRecordsToBeDispatched(
		unitId: string,
		query: QueryParamsDto<R>,
		recordQuery: RecordQueryParamsDto,
	) {
		const queryBuilder = this.createRecordQueryBuilder()
			.leftJoinAndSelect("record.outgoingInstances", "outgoingInstances")
			.leftJoinAndSelect("outgoingInstances.completedBy", "completedBy")
			.leftJoinAndSelect("completedBy.employee", "completedByEmployee")
			.leftJoinAndSelect("completedBy.position", "completedByPosition")
			.where("record.statusKey = :statusKey", {
				statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
			})
			.andWhere("record.recordTypeKey <> :recordTypeKey", {
				recordTypeKey: ERecordType.INTERNAL_MEMO,
			})
			.andWhere("record.unitId = :unitId", { unitId })
			.andWhere("outgoingInstances.isCurrent = :outgoingIsCurrent", {
				outgoingIsCurrent: true,
			});

		this.addCommonFilters(queryBuilder, recordQuery);
		this.addReceiverFilters(queryBuilder, recordQuery);
		this.selectRecordFields(queryBuilder).addSelect([
			"outgoingInstances.id",
			"completedBy.id",
			"completedByEmployee.id",
			"completedByEmployee.name",
			"completedByPosition.id",
			"completedByPosition.name",
		]);
		this.addPaginationAndOrdering(queryBuilder, query, "record", {
			submittedDate: "DESC",
		});

		const [items, count] = await queryBuilder.getManyAndCount();
		return { count, items };
	}

	async findDispatchedRecords(
		unitId: string,
		query: QueryParamsDto<R>,
		recordQuery: RecordQueryParamsDto,
	) {
		const queryBuilder = this.createRecordQueryBuilder()
			.leftJoinAndSelect("record.outgoingInstances", "outgoingInstances")
			.leftJoinAndSelect("outgoingInstances.dispatchedBy", "dispatchedBy")
			.leftJoinAndSelect("dispatchedBy.employee", "dispatchedByEmployee")
			.leftJoinAndSelect("dispatchedBy.position", "dispatchedByPosition")
			.where("record.statusKey = :statusKey", {
				statusKey: RecordStatusLabel[ERecordStatus.DISPATCHED],
			})
			.andWhere("record.unitId = :unitId", { unitId })
			.andWhere("outgoingInstances.isCurrent = :outgoingIsCurrent", {
				outgoingIsCurrent: true,
			});

		if (recordQuery.dispatchedBy) {
			queryBuilder.andWhere(
				new Brackets((qb) => {
					qb.andWhere(
						`"dispatchedByEmployee"."name"->>'en' ILIKE :dispatchedByNameEN`,
						{
							dispatchedByNameEN: `%${recordQuery.dispatchedBy}%`,
						},
					).orWhere(
						`"dispatchedByEmployee"."name"->>'am' ILIKE :dispatchedByNameAM`,
						{
							dispatchedByNameAM: `%${recordQuery.dispatchedBy}%`,
						},
					);
				}),
			);
		}
		this.addCommonFilters(queryBuilder, recordQuery);
		this.addReceiverFilters(queryBuilder, recordQuery);
		this.selectRecordFields(queryBuilder).addSelect([
			"outgoingInstances.id",
			"outgoingInstances.status",
			"dispatchedBy.id",
			"dispatchedByEmployee.id",
			"dispatchedByEmployee.name",
			"dispatchedByPosition.id",
			"dispatchedByPosition.name",
		]);
		this.addPaginationAndOrdering(queryBuilder, query, "record", {
			dispatchedDate: "DESC",
		});

		const [items, count] = await queryBuilder.getManyAndCount();
		return { count, items };
	}

	async findMyRecords(
		user: TCurrentUser,
		queryDto: QueryParamsDto<R>,
		recordQuery: RecordQueryParamsDto & {
			stepActions?: ERequestFormStepAction[];
		},
	) {
		const queryBuilder = this.createRecordQueryBuilder()
			.leftJoinAndSelect(
				"record.outgoingInstances",
				"outgoingInstance",
				"outgoingInstance.isCurrent = true",
			)
			.leftJoinAndSelect(
				"outgoingInstance.currentStepDefinition",
				"outgoingCurrentStepDef",
			);

		this.applyUserFilters(user, queryBuilder);

		this.addCommonFilters(queryBuilder, recordQuery);
		this.addReceiverFilters(queryBuilder, recordQuery);
		if (user?.employee?.position?.isDelegate) {
			if (user?.employee?.position?.delegationStartDate) {
				queryBuilder.andWhere("record.createdAt >= :delegationStartDate", {
					delegationStartDate: user.employee.position.delegationStartDate,
				});
			}
			if (user?.employee?.position?.delegationDeadline) {
				queryBuilder.andWhere("record.createdAt <= :delegationEndDate", {
					delegationEndDate: user.employee.position.delegationDeadline,
				});
			}
		}

		const stepActions = recordQuery.stepActions;
		if (stepActions?.length) {
			queryBuilder.andWhere(
				"outgoingCurrentStepDef.action IN (:...stepActions)",
				{
					stepActions,
				},
			);
		}

		this.selectRecordFields(queryBuilder);
		queryBuilder.addSelect([
			"outgoingInstance.id",
			"outgoingInstance.currentStepDefinitionId",
			"outgoingInstance.onReview",
			"outgoingInstance.reviewStartDate",
			"outgoingInstance.amharicReviewStartDate",
			"outgoingInstance.completedAt",
			"outgoingInstance.amharicCompletedAt",
			"outgoingCurrentStepDef.id",
			"outgoingCurrentStepDef.key",
			"outgoingCurrentStepDef.action",
			"outgoingCurrentStepDef.stepOrder",
			"outgoingCurrentStepDef.signatureSlot",
			"outgoingCurrentStepDef.signConfig",
			"outgoingCurrentStepDef.writeConfig",
			"outgoingCurrentStepDef.sendBackTargetStepKey",
			"outgoingCurrentStepDef.workflowDefinitionId",
		]);
		this.addPaginationAndOrdering(queryBuilder, queryDto, "record");
		queryBuilder.andWhere("record.isDelegation = :isDelegation", {
			isDelegation: false,
		});

		const [items, count] = await queryBuilder.getManyAndCount();
		return { count, items };
	}

	applyUserFilters(user: TCurrentUser, queryBuilder: SelectQueryBuilder<R>) {
		if (user.employee.position.isDelegate) {
			queryBuilder.where(
				new Brackets((qb) => {
					qb.where("record.initiatorId = :employeePositionId", {
						employeePositionId: user.employee.position.delegatorId,
					});
					// .andWhere("record.initiatedAs = :initiatedAs", {
					// 	initiatedAs: ERecordInitiatorRole.POSITION,
					// });
				}),
			);
		} else {
			queryBuilder.where(
				new Brackets((qb) => {
					qb.where(
						new Brackets((subQb) => {
							subQb
								.where("record.initiatorPositionId = :positionId", {
									positionId: user.employee.position.id,
								})
								.andWhere("record.initiatedAs = :initiatedAs", {
									initiatedAs: ERecordInitiatorRole.POSITION,
								});
						}),
					).orWhere(
						new Brackets((subQb) => {
							subQb
								.where("record.initiatorId = :employeePositionId", {
									employeePositionId: user.employee.position.employeePositionId,
								})
								.andWhere("record.initiatedAs = :initiatedAsSelf", {
									initiatedAsSelf: ERecordInitiatorRole.SELF,
								});
						}),
					);
				}),
			);
		}
	}

	async findMyParentRecords(
		positionId: string,
		queryDto: QueryParamsDto<R>,
		recordQuery: RecordQueryParamsDto,
	) {
		const queryBuilder = this.createRecordQueryBuilder().where(
			"record.initiatorPositionId = :positionId",
			{ positionId },
		);

		this.addCommonFilters(queryBuilder, recordQuery);
		this.addReceiverFilters(queryBuilder, recordQuery);
		this.selectRecordFields(queryBuilder);
		this.addPaginationAndOrdering(queryBuilder, queryDto, "record");

		const [items, count] = await queryBuilder.getManyAndCount();
		return { count, items };
	}

	async findOneByIncomingInstance(id: string): Promise<R> {
		return await this.dataSource.getRepository(R).findOne({
			where: {
				incomingInstances: {
					id,
				},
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
				},
				collaborators: {
					employeePosition: {
						employee: true,
						position: true,
					},
				},
				receivingUnits: {
					unit: true,
				},
				incomingInstances: {
					replyRecords: true,
				},
			},
		});
	}

	private createUnitRepositoryQueryBuilder(unitId: string) {
		return this.dataSource
			.getRepository(R)
			.createQueryBuilder("record")
			.leftJoin("record.content", "content", "content.isCurrent = true")
			.leftJoin("record.initiator", "initiator")
			.leftJoin("initiator.employee", "initiatorEmployee")
			.leftJoin("initiator.position", "initiatorPosition")
			.leftJoin("content.receiverEmployees", "receiverEmployee")
			.leftJoin("receiverEmployee.employeePosition", "receiverEmployeePosition")
			.leftJoin("receiverEmployeePosition.employee", "receiverEmployeeDetail")
			.leftJoin(
				"receiverEmployeePosition.position",
				"receiverEmployeePositionDetail",
			)
			.leftJoin("content.receiverPositions", "receiverPosition")
			.leftJoin("receiverPosition.position", "receiverPositionDetail")
			.select([
				"record.id",
				"record.referenceNumber",
				"record.statusKey",
				"record.recordTypeKey",
				"record.createdAt",
				"record.submittedDate",
				"record.approvedDate",
				"record.dispatchedDate",
				"record.amharicCreatedAt",
				"record.amharicSubmittedDate",
				"record.amharicApprovedDate",
				"record.amharicDispatchedDate",
				"content.subject",
				"content.nonSmartOfficeReceivers",
				"initiator.id",
				"initiatorEmployee.id",
				"initiatorEmployee.name",
				"initiatorPosition.id",
				"initiatorPosition.name",
				"receiverEmployee.id",
				"receiverEmployee.order",
				"receiverEmployeePosition.id",
				"receiverEmployeeDetail.id",
				"receiverEmployeeDetail.name",
				"receiverEmployeePositionDetail.id",
				"receiverEmployeePositionDetail.name",
				"receiverPosition.id",
				"receiverPosition.order",
				"receiverPositionDetail.id",
				"receiverPositionDetail.name",
			])
			.where("record.unitId = :unitId", { unitId });
	}

	async findSmartRecordsByUnit(unitId: string, queryDto: QueryParamsDto<R>) {
		const qb = this.createUnitRepositoryQueryBuilder(unitId).andWhere(
			"record.recordTypeKey NOT IN (:...types)",
			{
				types: [
					ERecordType.NON_SMART_USER,
					ERecordType.EXTERNAL_NON_SMART_USER,
				],
			},
		);
		this.addPaginationAndOrdering(qb, queryDto, "record");
		const [items, count] = await qb.getManyAndCount();
		return { count, items };
	}

	async findNonSmartRecordsByUnit(unitId: string, queryDto: QueryParamsDto<R>) {
		const qb = this.createUnitRepositoryQueryBuilder(unitId).andWhere(
			"record.recordTypeKey IN (:...types)",
			{
				types: [
					ERecordType.NON_SMART_USER,
					ERecordType.EXTERNAL_NON_SMART_USER,
				],
			},
		);
		this.addPaginationAndOrdering(qb, queryDto, "record");
		const [items, count] = await qb.getManyAndCount();
		return { count, items };
	}
}
