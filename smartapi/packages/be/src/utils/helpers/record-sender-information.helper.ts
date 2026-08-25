import { ERecordSenderInformationScope } from "../enums/iam/record-sender-information-scope.enum";

export type TSenderInformationVisibility = {
	showName: boolean;
	showSuffix: boolean;
	showSignature: boolean;
	showStamp: boolean;
};

export function getSenderInformationVisibility(
	scope: ERecordSenderInformationScope,
): TSenderInformationVisibility {
	return {
		showName: [
			ERecordSenderInformationScope.NAME,
			ERecordSenderInformationScope.NAME_AND_SIGNATURE,
			ERecordSenderInformationScope.NAME_AND_STAMP,
			ERecordSenderInformationScope.ALL,
		].includes(scope),
		showSuffix: [
			ERecordSenderInformationScope.NAME,
			ERecordSenderInformationScope.NAME_AND_SIGNATURE,
			ERecordSenderInformationScope.NAME_AND_STAMP,
			ERecordSenderInformationScope.ALL,
		].includes(scope),
		showSignature: [
			ERecordSenderInformationScope.NAME_AND_SIGNATURE,
			ERecordSenderInformationScope.SIGNATURE_AND_STAMP,
			ERecordSenderInformationScope.SIGNATURE,
			ERecordSenderInformationScope.ALL,
		].includes(scope),
		showStamp: [
			ERecordSenderInformationScope.NAME_AND_STAMP,
			ERecordSenderInformationScope.SIGNATURE_AND_STAMP,
			ERecordSenderInformationScope.STAMP,
			ERecordSenderInformationScope.ALL,
		].includes(scope),
	};
}
