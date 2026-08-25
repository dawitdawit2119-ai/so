import { BadRequestException, Injectable } from "@nestjs/common";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { In, Not, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { RecordFooter } from "@/so/entities/iam/record-element/footer.entity";
import { UserDocument } from "@/so/entities/iam/user/user-document.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EUserDocument, EUserStatus } from "@/so/utils/enums/user.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { safeSave } from "@/so/modules/mezgeb";

@Injectable()
export class UserDocumentRepository extends FileCrudRepository<UserDocument> {
	constructor(
		@InjectRepository(UserDocument)
		private readonly userDocumentRepository: Repository<UserDocument>,
	) {
		super(userDocumentRepository, "userId");
	}

	async findAAllMine(
		query: QueryParamsDto<UserDocument>,
		userId?: string,
	): Promise<{ count: number; items: UserDocument[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.userDocumentRepository.findAndCount({
			where: {
				userId,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async giveResponseToSubmittedDocument(
		documentId: string,
		status: EUserDocument,
		user: TCurrentUser,
	): Promise<any> {
		const document = await this.userDocumentRepository.findOne({
			where: { id: documentId },
			relations: {
				user: true,
			},
		});

		if (!document) {
			throw new BadRequestException("document_not_found");
		}

		if (document.user.status !== EUserStatus.SUBMITTED) {
			throw new BadRequestException("document_not_submitted");
		}

		const now = new Date();
		await safeSave(
			this.userDocumentRepository,
			{
				id: documentId,
			},
			{
				status,
				approvedById: user.id,
				approvedAt: now,
				localeApprovedAt: {
					am: await formatEthiopianDateAmharic(now.getTime()),
				},
			},
		);
	}

	async findAllMine(
		query: QueryParamsDto<UserDocument>,
		parentId?: string,
	): Promise<{ count: number; items: UserDocument[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.userDocumentRepository.findAndCount({
			where: {
				userId: parentId,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findAll(
		query: QueryParamsDto<UserDocument>,
		parentId?: string,
	): Promise<{ count: number; items: UserDocument[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.userDocumentRepository.findAndCount({
			where: {
				userId: parentId,
				status: Not(In([EUserDocument.PENDING])),
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
