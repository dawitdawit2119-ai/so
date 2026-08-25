import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class RecordAttachmentRepository extends FileCrudRepository<RecordAttachment> {
	constructor(
		@InjectRepository(RecordAttachment)
		private readonly recordAttachmentRepository: Repository<RecordAttachment>,
	) {
		super(recordAttachmentRepository, "recordContentId");
	}
}
