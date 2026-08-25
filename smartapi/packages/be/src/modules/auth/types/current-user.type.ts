import { PositionType } from "../../../entities/iam/organization-structure/position-type.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { EUserStatus, EUserType } from "../../../utils/enums/user.enum";

export type TRefreshTokenBody = {
	userId: string;
	phoneNumber: string;
	username: string;
};

export type TCurrentTokenUser = {
	id: string;
	email: string;
	name: LocaleValidationDto;
	sharepointId?: string;
	userType: EUserType;
	status: EUserStatus;
	hasSetPassword: boolean;
	hasFinishedRegistration: boolean;
	hasFinishedDMSOnboarding: boolean;
	username: string;
	phoneNumber: string;
	roles: {
		key: string;
		id: string;
	}[];
	permissions: {
		key: string;
		id: string;
	}[];
	employee: {
		id: string;
		organizationId: string;
		unitId: string;
		name: LocaleValidationDto;
		positions: {
			id: string;
			key: string;
			name: LocaleValidationDto;
			employeePositionId: string;
			hasDelegated: boolean;
			delegationDeadline: Date;
			delegationStartDate: Date;
			projectId: string;
			isDelegate: boolean;
			delegatorId?: string;
			rank: number;
			parentPositionId: string;
			applications: {
				key: string;
				id: string;
			}[];
			permissions: {
				key: string;
				id: string;
			}[];
			positionTypes: PositionType[];
			positionType: PositionType;
		}[];
	}[];
};

export type TCurrentUser = {
	id: string;
	email: string;
	name: LocaleValidationDto;
	sharepointId?: string;
	userType: EUserType;
	status: EUserStatus;
	username: string;
	phoneNumber: string;
	sessionId: string;
	hasFinishedRegistration: boolean;
	hasFinishedDMSOnboarding: boolean;
	roles: {
		key: string;
		id: string;
	}[];
	permissions: {
		key: string;
		id: string;
	}[];
	employee: {
		id: string;
		organizationId: string;
		unitId: string;
		name: LocaleValidationDto;
		position: {
			id: string;
			key: string;
			employeePositionId: string;
			name: LocaleValidationDto;
			isDelegate: boolean;
			hasDelegated: boolean;
			delegatorId?: string;
			rank: number;
			delegationDeadline: Date;
			delegationStartDate: Date;
			projectId?: string;
			parentPositionId: string;
			applications: {
				key: string;
				id: string;
			}[];
			permissions: {
				key: string;
				id: string;
			}[];
			positionTypes: PositionType[];
			positionType: PositionType;
		};
		delegatedPositions?: {
			id: string;
			key: string;
			employeePositionId: string;
			isDelegate: boolean;
			delegationDeadline: Date;
			delegationStartDate: Date;
			delegatorId?: string;
			parentPositionId: string;
			applications: {
				key: string;
				id: string;
			}[];
			permissions: {
				key: string;
				id: string;
			}[];
			positionTypes: PositionType[];
		}[];
	};
};
