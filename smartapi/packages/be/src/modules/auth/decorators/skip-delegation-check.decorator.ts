import { SetMetadata } from "@nestjs/common";

export const SKIP_DELEGATION_CHECK = "skipDelegationCheck";
export const SkipDelegationCheck = (skip = true) =>
	SetMetadata(SKIP_DELEGATION_CHECK, skip);
