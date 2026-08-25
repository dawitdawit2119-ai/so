import { DocumentOcr } from "@/so/entities/dms/document/document-ocr.entity";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

@Injectable()
export class DocumentOcrRepository {
	constructor(
		@InjectRepository(DocumentOcr)
		readonly repo: Repository<DocumentOcr>,
	) {}

	async createPending(
		documentVersionId: string,
		language?: string,
	): Promise<DocumentOcr> {
		const record = this.repo.create({
			documentVersionId,
			status: "pending",
			attempts: 0,
			language,
		});
		return this.repo.save(record);
	}

	async findByVersionId(
		documentVersionId: string,
	): Promise<DocumentOcr | null> {
		return this.repo.findOne({ where: { documentVersionId } });
	}

	async findAllPending(
		skip = 0,
		take = 100,
	): Promise<{ items: DocumentOcr[]; count: number }> {
		const [items, count] = await this.repo.findAndCount({
			where: { status: "pending" },
			select: { id: true, documentVersionId: true },
			skip,
			take,
		});
		return { items, count };
	}

	async resetStuckProcessing(): Promise<void> {
		await this.repo.update({ status: "processing" }, { status: "pending" });
	}
}
