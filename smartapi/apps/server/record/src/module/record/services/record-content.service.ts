import { Injectable, Inject, Logger } from "@nestjs/common";
import { RecordContentRepository } from "../repositories/record-content.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";

@Injectable()
export class RecordContentService extends TExtraCrudService<RecordContent> {
	constructor(
		private readonly recordContentRepository: RecordContentRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(recordContentRepository, rmsRMQClient);
	}

	async findByRecordId(recordId: string) {
		const recordContent =
			await this.recordContentRepository.findPreviousContentByRecordId(
				recordId,
			);
		if (!recordContent) {
			return null;
		}

		const outgoingHistory =
			await this.recordContentRepository.findByIdWithOutgoingHistories(
				recordId,
			);

		const ccEmployees =
			recordContent.ccs
				?.filter((cc) => cc.employeePosition)
				.map((cc) => ({
					id: cc.id,
					type: cc.type,
					employeePosition: {
						id: cc.employeePosition.id,
						employee: {
							id: cc.employeePosition.employee.id,
							name: cc.employeePosition.employee.name,
						},
						position: {
							id: cc.employeePosition.position.id,
							name: cc.employeePosition.position.name,
						},
					},
				})) || [];

		const ccPositions =
			recordContent.ccs
				?.filter((cc) => cc.position && !cc.employeePosition)
				.map((cc) => ({
					id: cc.id,
					type: cc.type,
					position: {
						id: cc.position.id,
						name: cc.position.name,
					},
				})) || [];

		return {
			id: recordContent.id,
			recordId: recordContent.recordId,
			body: recordContent.body,
			subject: recordContent.subject,
			header: recordContent.header,
			footer: recordContent.footer,
			isCurrent: recordContent.isCurrent,
			createdAt: recordContent.createdAt,
			updatedAt: recordContent.updatedAt,
			outgoingHistories: [outgoingHistory],
			ccEmployees,
			ccPositions,
		};
	}
}
