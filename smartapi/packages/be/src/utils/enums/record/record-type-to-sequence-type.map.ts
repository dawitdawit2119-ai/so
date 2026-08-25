import { ERecordSequenceType, ERecordType } from "../statuses/record-type.enum";

export const RECORD_TYPE_TO_SEQUENCE_TYPE: Partial<
	Record<ERecordType, ERecordSequenceType>
> = {
	[ERecordType.EXTERNAL]: ERecordSequenceType.EXTERNAL,
	[ERecordType.INTERNAL]: ERecordSequenceType.INTERNAL,
	[ERecordType.INTERNAL_MEMO]: ERecordSequenceType.INTERNAL_MEMO,
};

export function getSequenceTypeForRecordType(
	recordTypeKey?: ERecordType | null,
): ERecordSequenceType {
	return (
		(recordTypeKey && RECORD_TYPE_TO_SEQUENCE_TYPE[recordTypeKey]) ??
		ERecordSequenceType.INTERNAL
	);
}
