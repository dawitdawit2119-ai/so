import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { RecordSequence } from "@/so/entities/record/record/record-sequence.entity";
import { convertToEthiopianDate } from "@/so/utils/date-convertor";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	EPReferredLanguage,
	ERecordSequenceType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { BadRequestException, Logger } from "@nestjs/common";
import { EntityManager, IsNull } from "typeorm";

export const generateReferenceNumber = async (
	prefix: LocaleValidationDto,
	unitId: string,
	manager: EntityManager,
	recordSequenceType: ERecordSequenceType,
	recordPrefixId?: string,
	preferred_language: EPReferredLanguage = EPReferredLanguage.AM,
	referenceNumberCountFirst: boolean = true,
) => {
	const [year, month, day] = await convertToEthiopianDate(Date.now());

	Logger.log({
		prefix,
		unitId,
		recordPrefixId,
		preferred_language,
		referenceNumberCountFirst,
		recordSequenceType,
	});
	if (!prefix && !recordPrefixId) {
		throw new BadRequestException("prefix_is_required");
	}

	const recordPrefix = recordPrefixId
		? await manager.getRepository(RecordPrefix).findOne({
				where: {
					id: recordPrefixId,
				},
				select: {
					id: true,
					name: true,
				},
			})
		: null;

	if (recordPrefixId && !recordPrefix) {
		throw new BadRequestException("record_prefix_not_found");
	}

	const recordSequence = await manager.getRepository(RecordSequence).findOne({
		where: {
			recordPrefixId: recordPrefixId || IsNull(),
			unitId,
			year,
			recordSequenceType,
		},
	});

	if (!recordSequence) {
		await manager.getRepository(RecordSequence).insert({
			recordPrefixId,
			unitId,
			year,
			recordSequenceType,
		});
	}

	await manager.getRepository(RecordSequence).increment(
		{
			recordPrefixId: recordPrefixId || IsNull(),
			unitId,
			year,
			recordSequenceType,
		},
		"count",
		1,
	);

	const count = recordSequence ? recordSequence.count : 0;
	const displayPrefix = recordPrefix
		? recordPrefix.name[preferred_language]
		: prefix[preferred_language];

	return referenceNumberCountFirst
		? `${displayPrefix}/${count.toString().padStart(4, "0")}/${year}`
		: `${displayPrefix}/${year}/${count.toString().padStart(4, "0")}`;
};
