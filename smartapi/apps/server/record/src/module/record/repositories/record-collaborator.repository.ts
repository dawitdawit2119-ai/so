import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { EntityManager, MoreThan, Not, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { RecordCollaborator } from "@/so/entities/record/record/record-collaborator.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ESignStatus } from "@/so/utils/enums/statuses/sign-status.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { ERecordStatus } from "@/so/utils/enums/statuses/record-status.enum";
import { safeSave } from "@/so/modules/mezgeb";
import {
	RecordCollaboratorQueryParamsDto,
	SignRecordDto,
} from "../dtos/record-collaborator.dto";
import { EmployeeSignature } from "@/so/entities/iam/record-element/employee-signature.entity";
import { RecordSignature } from "@/so/entities/record/record/record-signature.entity";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { FindRecordRepository } from "./find-record.repository";
import { getAllColumnsForSelect } from "@/so/modules/typeorm/select-all-column";

@Injectable()
export class RecordCollaboratorRepository extends TExtraCrudRepository<RecordCollaborator> {
	constructor(
		@InjectRepository(RecordCollaborator)
		private readonly recordCollaboratorRepository: Repository<RecordCollaborator>,
		private readonly findRecordRepository: FindRecordRepository,
	) {
		super(recordCollaboratorRepository, "recordId");
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<RecordCollaborator>,
		manager?: EntityManager,
	): Promise<{ count: number; items: RecordCollaborator[] }> {
		const repo = manager
			? manager.getRepository<RecordCollaborator>(RecordCollaborator)
			: this.recordCollaboratorRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				recordId: parentId,
			},
			...options,
			select: {
				...getAllColumnsForSelect(RecordCollaborator, repo.manager.connection),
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
			},
			relations: {
				employeePosition: {
					employee: true,
				},
			},
		});

		return {
			count,
			items,
		};
	}

	async getTeamAssignedRecords(
		employeePositionId: string,
		queryDto: QueryParamsDto<RecordCollaborator>,
		collaboratorQuery: RecordCollaboratorQueryParamsDto,
	) {
		return await this.findRecordRepository.findRecordsOnCollaboration(
			employeePositionId,
			queryDto,
			collaboratorQuery,
		);
	}

	async storeCollabHistory(manager: EntityManager, recordId: string) {
		await safeSave(
			manager.getRepository(RecordCollaborator),
			{ recordId },
			{ isCurrent: false },
		);
	}

	async signTeamRecord(
		manager: EntityManager,
		payload: SignRecordDto,
		user: TCurrentUser,
	) {
		const recordCollab = await manager
			.getRepository(RecordCollaborator)
			.findOne({
				where: {
					id: payload.collabId,
					userId: user.id,
				},
				relations: {
					record: {
						content: true,
					},
				},
				select: {
					comment: true,
					signedAt: true,
					amharicSignedAt: true,
					signStatus: true,
					employeePositionId: true,
					recordId: true,
					isCurrent: true,
					userId: true,
					id: true,
					record: {
						id: true,
						isWithTeamSignature: true,
						withOwnStamp: true,
						metadata: true,
						recordTypeKey: true,
						initiatorId: true,
						content: {
							id: true,
							isCurrent: true,
							version: true,
						},
					},
				},
			});

		if (!recordCollab) {
			throw new NotFoundException(
				"record_assigned_for_collaboration_not_found",
			);
		}

		if (recordCollab.signStatus === ESignStatus.SKIPPED) {
			throw new BadRequestException("record_already_forwarded_by_initiator");
		}

		if (recordCollab.signStatus !== ESignStatus.DRAFT) {
			throw new NotFoundException("record_already_signed");
		}

		recordCollab.signStatus = payload.signStatus;
		recordCollab.comment = payload.comment;
		const now = new Date();

		recordCollab.signedAt = now;
		recordCollab.amharicSignedAt = await formatEthiopianDateAmharic(
			now.getTime(),
		);

		if (recordCollab.record?.isWithTeamSignature) {
			await this.signRecord(manager, {
				recordContentId: recordCollab.record.content.find((x) => x.isCurrent)
					.id,
				recordId: recordCollab.recordId,
				signatureId: payload?.signatureId,
				version: recordCollab.record.content.find((x) => x.isCurrent).version,
				collabId: recordCollab.id,
				employeeId: user.employee.id,
			});
		}

		await safeSave(
			manager.getRepository(RecordCollaborator),
			{ id: recordCollab.id },
			recordCollab,
		);
		return recordCollab;
	}

	async isAllApproved(
		manager: EntityManager,
		recordId: string,
	): Promise<boolean> {
		const recordCollaborators = await manager
			.getRepository(RecordCollaborator)
			.find({
				where: { recordId },
				select: {
					id: true,
					signStatus: true,
				},
			});

		return recordCollaborators.every(
			(collab) =>
				collab.signStatus === ESignStatus.SIGNED ||
				collab.signStatus === ESignStatus.REJECTED,
		);
	}

	async getInitiatorPosition(
		manager: EntityManager,
		employeePositionId: string,
	): Promise<Position | null> {
		const position = await manager.getRepository(Position).findOne({
			where: {
				employeePositions: {
					id: employeePositionId,
				},
			},
			select: {
				id: true,
				name: true,
			},
		});

		return position;
	}

	async signCollaborationRecord(
		manager: EntityManager,
		recordId: string,
		employeePositionId: string,
	): Promise<any> {
		const collborator = await manager
			.getRepository(RecordCollaborator)
			.findOne({
				where: {
					recordId,
					employeePositionId,
				},
				select: {
					id: true,
				},
			});
		return await safeSave(
			manager.getRepository(RecordCollaborator),
			{ id: collborator.id },
			{
				signStatus: ESignStatus.SIGNED,
				signedAt: new Date(),
				amharicSignedAt: await formatEthiopianDateAmharic(new Date().getTime()),
			},
		);
	}

	async signRecord(
		manager: EntityManager,
		payload: {
			recordId: string;
			recordContentId: string;
			version: number;
			signatureId?: string;
			collabId?: string;
			employeeId?: string;
			delegatorId?: string;
		},
	) {
		const signatureId =
			payload.signatureId ??
			(await this.getEmployeeSignature(manager, payload.employeeId)).id;

		const signature = await manager.getRepository(RecordSignature).exists({
			where: {
				signatureId,
				recordContentId: payload.recordContentId,
				version: payload.version,
				recordCollaboratorId: payload.collabId,
			},
		});

		if (!signature) {
			await Promise.all([
				manager
					.getRepository(RecordSignature)
					.save({
						signatureId: signatureId,
						recordContentId: payload.recordContentId,
						recordCollaboratorId: payload.collabId,
						version: payload.version,
						isDelegate: !!payload.delegatorId,
						delegatorId: payload?.delegatorId ?? null,
					}),
				// payload.collabId
				// 	? safeSave(manager.getRepository(RecordCollaborator), payload.collabId, {
				// 		signStatus: ESignStatus.SIGNED,
				// 		signedAt: new Date(),
				// 	})
				// 	: Promise.resolve(),
			]);
		}
	}

	private async getEmployeeSignature(
		manager: EntityManager,
		employeeId: string,
	) {
		const signature = await manager.getRepository(EmployeeSignature).findOne({
			where: {
				employeeId,
				isCurrent: true,
			},
			select: {
				id: true,
			},
		});

		if (!signature) {
			throw new NotFoundException("your_default_signature_is_not_found");
		}
		return signature;
	}

	async getRecordForCollaboratorSignedNotification(id: string) {
		const recordCollaborator = await this.recordCollaboratorRepository.findOne({
			where: {
				id,
			},
			relations: {
				record: {
					initiator: {
						employee: {
							user: true,
						},
					},
					initiatorPosition: {
						employeePositions: {
							employee: {
								user: true,
							},
						},
					},
					content: true,
				},
			},
		});
		return recordCollaborator;
	}

	async updateCollaboratorSignStatusOnForceDispatch(
		manager: EntityManager,
		recordId: string,
	) {
		await manager.update(
			RecordCollaborator,
			{ recordId, signStatus: ESignStatus.DRAFT },
			{ signStatus: ESignStatus.SKIPPED },
		);
	}

	async getCollaboratorByRecordAndUser(
		manager: EntityManager,
		recordId: string,
		userId: string,
	) {
		const repo = manager
			? manager.getRepository(RecordCollaborator)
			: this.recordCollaboratorRepository;

		return await repo.findOne({
			where: {
				recordId,
				userId,
			},
			relations: {
				record: true,
			},
			select: {
				id: true,
				recordId: true,
				userId: true,
				record: {
					id: true,
					recordTypeKey: true,
					withOwnStamp: true,
					metadata: true,
					initiatorId: true,
					initiationType: true,
				},
			},
		});
	}

	async updateAllCollaborationsToDraft(
		recordId: string,
		manager?: EntityManager,
	): Promise<void> {
		const repo = manager
			? manager.getRepository(RecordCollaborator)
			: this.recordCollaboratorRepository;

		await repo.update({ recordId }, { signStatus: ESignStatus.DRAFT });
	}
}
