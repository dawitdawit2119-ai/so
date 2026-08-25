import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { NewsCategory } from "@/so/entities/cms/news-category.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class NewsCategoryRepository extends FileCrudRepository<NewsCategory> {
	constructor(
		@InjectRepository(NewsCategory)
		private readonly newsCategoryRepository: Repository<NewsCategory>,
	) {
		super(newsCategoryRepository);
	}
}
