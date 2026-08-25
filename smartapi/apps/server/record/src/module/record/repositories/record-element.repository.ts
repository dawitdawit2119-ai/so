import { Injectable, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";
import { InjectDataSource } from "@nestjs/typeorm";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EmployeeSignature } from "@/so/entities/iam/record-element/employee-signature.entity";
import { RecordFooter } from "@/so/entities/iam/record-element/footer.entity";
import { RecordHeader } from "@/so/entities/iam/record-element/header.entity";

@Injectable()
export class RecordElementRepository {
	constructor(
		@InjectDataSource()
		private readonly dataSource: DataSource,
		private readonly fileUploadService: FileUploadService,
	) {}

	async getEmployeeSignature(employeeId: string) {
		const signature = await this.dataSource
			.getRepository(EmployeeSignature)
			.findOne({
				where: {
					isCurrent: true,
					employeeId: employeeId,
				},
				select: {
					id: true,
					fileInfo: true,
					isCurrent: true,
					employeeId: true,
				},
			});

		if (!signature) {
			throw new NotFoundException("employee_signature_not_found");
		}

		return signature;
	}

	async activeHeaderAndFooterExists(
		unitId: string,
	): Promise<{ headerExists: boolean; footerExists: boolean }> {
		const [headerExists, footerExists] = await Promise.all([
			this.dataSource.getRepository(RecordHeader).count({
				where: {
					isCurrent: true,
					unitId: unitId,
				},
			}),
			this.dataSource.getRepository(RecordFooter).count({
				where: {
					isCurrent: true,
					unitId: unitId,
				},
			}),
		]);

		return {
			headerExists: headerExists > 0,
			footerExists: footerExists > 0,
		};
	}
}
