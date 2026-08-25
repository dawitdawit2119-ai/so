import { BadRequestException, Injectable } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { ERecordSequenceType } from "@/so/utils/enums/statuses/record-type.enum";
import {
	AddNonSmartAndAssignDto,
	UpdateNonSmartAndAssignDto,
	UploadNonSmartOfficeRecordDto,
} from "src/module/record/dtos/record.dto";
import { RecordRepository } from "src/module/record/repositories/record.repository";
import { generateReferenceNumber } from "src/utils/reference-number";
import { RecordBoxService } from "./recordbox.service";

@Injectable()
export class NonSmartRecordAssignmentService {
	constructor(
		private readonly transactionService: TransactionService,
		private readonly recordBoxService: RecordBoxService,
		private readonly recordRepository: RecordRepository,
		private readonly fileUploadService: FileUploadService,
	) {}

	async startAssignment(
		recordId: string,
		user: TCurrentUser,
		manager?: EntityManager,
	) {
		if (manager) {
			return this._startAssignment(recordId, user, manager);
		}
		return await this.transactionService.executeInTransaction(async (qr) => {
			return this._startAssignment(recordId, user, qr.manager);
		});
	}

	private async _startAssignment(
		recordId: string,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		const record = await this.recordRepository.approveRecordUpload(
			{
				recordId,
				uploadedSuccessfully: true,
			},
			user,
			manager,
		);

		if (record) {
			const resp = await this.recordRepository.uploadOnRecordBox(
				record,
				user,
				manager,
			);
			return resp;
		}
	}

	async addNonSmartCore(
		payload: UploadNonSmartOfficeRecordDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			return this._addNonSmartCore(payload, user, qr.manager);
		});
	}

	private async _addNonSmartCore(
		payload: UploadNonSmartOfficeRecordDto,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		let minioResponse: { presigned: string; fileInfo: MinioFileOptions };
		if (!payload.fileInfo.bucket) {
			minioResponse = await this.fileUploadService.getUploadPresigned(
				payload.fileInfo,
				EMinioBucket.NON_SMART_RECORDS,
			);
		} else {
			minioResponse = {
				presigned: "",
				fileInfo: payload.fileInfo,
			};
		}

		const unitMetadata = await this.recordRepository.findUnitPrefix(
			user.employee.unitId,
			manager,
		);

		if (
			!unitMetadata.configuration?.externalReferenceNumberPrefix?.[
				payload.preferredLanguage
			]
		) {
			throw new BadRequestException(
				`${payload.preferredLanguage}_external_reference_prefix_required`,
			);
		}

		const referenceNumber = await generateReferenceNumber(
			unitMetadata.configuration.externalReferenceNumberPrefix,
			user.employee.unitId,
			manager,
			ERecordSequenceType.EXTERNAL,
			payload.recordPrefixId,
			payload.preferredLanguage,
			unitMetadata.configuration.referenceNumberCountFirst,
		);

		const record = await this.recordRepository.uploadNonSmartOfficeRecord(
			{
				...payload,
				fileInfo: minioResponse.fileInfo,
			},
			referenceNumber,
			user,
			manager,
		);

		return {
			recordId: record.id,
			contentId: record.content?.find((c) => c.isCurrent)?.id,
			...minioResponse,
		};
	}

	async updateNonSmartCore(
		recordId: string,
		payload: UploadNonSmartOfficeRecordDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			return this._updateNonSmartCore(recordId, payload, user, qr.manager);
		});
	}

	private async _updateNonSmartCore(
		recordId: string,
		payload: UploadNonSmartOfficeRecordDto,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		const record = await this.recordRepository.getNonSmartOfficeRec(
			recordId,
			user,
			manager,
		);

		if (record.recordBoxes.length) {
			throw new BadRequestException("record_already_started_assignment");
		}

		await this.recordRepository.deleteRecord(record.id, manager);

		let minioResponse: { presigned: string; fileInfo: MinioFileOptions };
		if (!payload.fileInfo.bucket) {
			minioResponse = await this.fileUploadService.getUploadPresigned(
				payload.fileInfo,
				EMinioBucket.NON_SMART_RECORDS,
			);
		} else {
			minioResponse = {
				presigned: "",
				fileInfo: payload.fileInfo,
			};
		}
		payload.id = record.id;
		payload.createdAt = record.createdAt;
		payload.amharicCreatedAt = record.amharicCreatedAt;
		await this.recordRepository.uploadNonSmartOfficeRecord(
			{
				...payload,
				fileInfo: minioResponse?.fileInfo ?? record.fileInfo,
			},
			record.referenceNumber,
			user,
			manager,
		);

		return {
			...minioResponse,
			recordId,
			recordContentId: record?.content?.find((x) => x.isCurrent)?.id,
		};
	}

	async addNonSmartAndAssign(
		payload: AddNonSmartAndAssignDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const uploadResult = await this._addNonSmartCore(
				payload.uploadDto,
				user,
				qr.manager,
			);
			const startAssignmentResult = await this.startAssignment(
				uploadResult.recordId,
				user,
				qr.manager,
			);

			for (const recordBoxId of startAssignmentResult.recordBoxes) {
				await this.recordBoxService.assignRecordWithManager(
					{
						...payload.assignDto,
						recordId: uploadResult.recordId,
						recordBoxId,
					},
					user,
					qr.manager,
				);
			}

			return uploadResult;
		});
	}

	async updateNonSmartAndAssign(
		recordId: string,
		payload: UpdateNonSmartAndAssignDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const uploadResult = await this._updateNonSmartCore(
				recordId,
				payload.uploadDto,
				user,
				qr.manager,
			);
			const startAssignmentResult = await this.startAssignment(
				recordId,
				user,
				qr.manager,
			);

			for (const recordBoxId of startAssignmentResult.recordBoxes) {
				await this.recordBoxService.assignRecordWithManager(
					{
						...payload.assignDto,
						recordId,
						recordBoxId,
					},
					user,
					qr.manager,
				);
			}

			return uploadResult;
		});
	}
}
