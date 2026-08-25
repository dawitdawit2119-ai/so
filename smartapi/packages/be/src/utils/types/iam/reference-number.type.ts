import type { UnitConfiguration } from "../../../entities/iam/organization-structure/unit-configuration.entity";
import { ERecordSequenceType } from "../../enums/statuses/record-type.enum";

export const referenceNumberFieldBySequenceType: Record<
	ERecordSequenceType,
	keyof Pick<
		UnitConfiguration,
		| "externalReferenceNumberPrefix"
		| "internalMemoReferenceNumberPrefix"
		| "referenceNumberPrefix"
	>
> = {
	[ERecordSequenceType.EXTERNAL]: "externalReferenceNumberPrefix",
	[ERecordSequenceType.INTERNAL_MEMO]: "internalMemoReferenceNumberPrefix",
	[ERecordSequenceType.INTERNAL]: "referenceNumberPrefix",
};
