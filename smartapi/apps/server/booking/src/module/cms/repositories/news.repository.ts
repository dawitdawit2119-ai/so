import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { News } from "@/so/entities/cms/news.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { ENewsStatus } from "@/so/utils/enums/cms/cms.enum";

@Injectable()
export class NewsRepository extends FileCrudRepository<News> {
	constructor(
		@InjectRepository(News)
		private readonly newsRepository: Repository<News>,
	) {
		super(newsRepository);
	}

	async publishNews(newsId: string): Promise<void> {
		const news = await this.newsRepository.findOne({
			where: { id: newsId },
			select: {
				id: true,
				status: true,
			},
		});
		if (!news) {
			throw new Error("News not found");
		}
		if (news.status == ENewsStatus.PUBLISHED) {
			throw new Error("News is already published");
		}
		await this.newsRepository.update(newsId, {
			status: ENewsStatus.PUBLISHED,
		});
	}
}
