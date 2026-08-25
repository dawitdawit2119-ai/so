import { Injectable } from "@nestjs/common";
import { RecordTypeRepository } from "../repositories/record-type.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { RecordSendingPolicyService } from "./record-sending-policy.service";

@Injectable()
export class RecordTypeService {
	constructor(
		private readonly recordTypeRepository: RecordTypeRepository,
		private readonly recordSendingPolicyService: RecordSendingPolicyService,
	) {}

	async getAllRecordTypes(user: TCurrentUser) {
		const result = await this.recordTypeRepository.getRecordTypes(
			user.employee.unitId,
			user.employee.position?.positionType?.key,
		);
		const allowed = await this.recordSendingPolicyService.getAllowedRecordTypes(
			user.employee.unitId,
			user.employee.position?.positionType?.id,
			user.employee.position?.id,
		);
		const governed = new Set<ERecordType>([
			ERecordType.EXTERNAL,
			ERecordType.INTERNAL,
			ERecordType.INTERNAL_MEMO,
			ERecordType.DIRECT,
		]);
		const items = result.items.filter(
			(item) => !governed.has(item.key) || allowed.has(item.key),
		);
		return { items, count: items.length };
	}
}
