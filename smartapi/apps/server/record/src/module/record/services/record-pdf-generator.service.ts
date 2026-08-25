import { FileUploadService } from "@/so/modules/minio/minio.service";
import { Injectable } from "@nestjs/common";
import { RecordRepository } from "../repositories/record.repository";
import { RecordElementRepository } from "../repositories/record-element.repository";

@Injectable()
export class RecordPdfGeneratorService {
	constructor(
		private readonly fileUploadService: FileUploadService,
		private readonly recordRepository: RecordRepository,
		private readonly recordElementRepository: RecordElementRepository,
	) {}

	async generateRecordPdf(recordId: string): Promise<any> {
		const record =
			await this.recordRepository.getRecordForPDFGeneration(recordId);

		if (!record) {
			return;
		}

		console.log("record", record);
	}
}
