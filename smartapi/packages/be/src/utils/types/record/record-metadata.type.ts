import type { LocaleValidationDto } from "../../dtos/locale-validation.dto";

export type TRecordMetadata = {
	organizationName?: LocaleValidationDto;
	deliveredBy?: LocaleValidationDto;
	comment?: string;
	approverSignatureId?: string;
	approverStampId?: string;
	employeePositionId?: string;
	delegateeEmployeePositionId?: string;
	positionId?: string;
	positionName?: LocaleValidationDto;
	isDelegate?: boolean;
	delegatorEmployeePositionId?: string;
	initiatorSignatureId?: string;
	/** Checker EmployeeSignature id — used to sign the cover letter on send-to-RO. */
	requestFormLetterSignatureId?: string;
	/** Checker EmployeeStamp (teeter) id when present — used with the letter signature. */
	requestFormLetterStampId?: string;
};
