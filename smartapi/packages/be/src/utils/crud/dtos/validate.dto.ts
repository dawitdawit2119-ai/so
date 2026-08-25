import { BadRequestException } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validateSync } from "class-validator";

export function validateDto<T extends object>(
	dto: new () => T,
	itemData: object,
): T {
	const instance = plainToInstance(dto, itemData, {
		enableImplicitConversion: true,
	});
	const errors = validateSync(instance, {
		whitelist: true,
		forbidNonWhitelisted: false,
	});
	const errorMessages = errors.flatMap((error) => [
		...Object.values(error.constraints ?? {}),
		...((error.children ?? []).flatMap((child) =>
			Object.values(child.constraints ?? {}),
		) ?? []),
	]);
	if (errorMessages.length > 0) {
		throw new BadRequestException(errorMessages[0]);
	}
	return instance;
}
