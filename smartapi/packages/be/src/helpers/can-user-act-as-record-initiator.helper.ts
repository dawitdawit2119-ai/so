import { TCurrentUser } from "../modules/auth/types/current-user.type";

type TRecordInitiatorFields = {
	initiatorId?: string | null;
	delegateInitiatorId?: string | null;
};

export function canUserActAsRecordInitiator(
	record: TRecordInitiatorFields,
	user: TCurrentUser,
): boolean {
	const actorEmpPosId = user.employee?.position?.employeePositionId;
	if (!actorEmpPosId) {
		return false;
	}

	if (record.initiatorId === actorEmpPosId) {
		return true;
	}

	if (record.delegateInitiatorId === actorEmpPosId) {
		return true;
	}

	if (
		user.employee.position.isDelegate &&
		record.initiatorId === user.employee.position.delegatorId
	) {
		return true;
	}

	return false;
}
