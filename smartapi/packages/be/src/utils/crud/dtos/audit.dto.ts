import { type LocaleValidationDto } from "../../dtos/locale-validation.dto";

type AuditUser = {
	id: string;
	email?: string;
	name: LocaleValidationDto;
	userType: string;
	phone?: string;
	position: LocaleValidationDto;
	employeeId?: string;
	employeePositionId?: string;
};

export enum EAuditAction {
	CREATE = "CREATE",
	UPDATE = "UPDATE",
	DELETE = "DELETE",
	CREATE_CHILD = "CREATE_CHILD",
	DELETE_CHILD = "DELETE_CHILD",
}

export class CreateAuditCommand {
	modelName: string;
	action: EAuditAction;
	modelId: string;
	userId: string;
	ip?: string;
	user: AuditUser;
	oldPayload?: {
		[name: string]: any;
	};
	payload?: {
		[name: string]: any;
	};
}
