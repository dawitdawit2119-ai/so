import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { AboutUs } from "@/so/entities/cms/about-us.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class AboutUsRepository extends FileCrudRepository<AboutUs> {
	constructor(
		@InjectRepository(AboutUs)
		private readonly aboutUsRepository: Repository<AboutUs>,
	) {
		super(aboutUsRepository);
	}

	async ourStoryUploadStatus(payload: {
		id: string;
		status: "COMPLETED" | "FAILED";
	}) {
		const file = await this.aboutUsRepository.findOne({
			where: {
				id: payload.id,
			},
			select: {
				id: true,
				uploadedSuccessfully: true,
			},
		});

		if (!file) {
			throw new Error(`File with id ${payload.id} not found`);
		}

		if (file.uploadedSuccessfully)
			throw new Error(
				`File with id ${payload.id} already uploaded successfully`,
			);

		if (payload.status === "COMPLETED") {
			await this.aboutUsRepository.manager.transaction(async (manager) => {
				await manager.update(this.aboutUsRepository.target, payload.id, {
					uploadedSuccessfully: true,
					isCurrent: true,
				});
			});
		} else {
			await this.aboutUsRepository.delete(payload.id);
		}
	}
}
