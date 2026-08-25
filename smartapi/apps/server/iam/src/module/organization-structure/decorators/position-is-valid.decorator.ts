import {
	ValidationArguments,
	ValidationOptions,
	registerDecorator,
} from "class-validator";

export function PositionIsValid(validationOptions?: ValidationOptions) {
	return (dtoInstance: object, propertyName: string) => {
		registerDecorator({
			name: "PositionIsValid",
			target: dtoInstance.constructor,
			propertyName,
			options: validationOptions,
			validator: {
				validate(value: unknown, args: ValidationArguments): boolean {
					if (!value || typeof value !== "string") return false; // required field

					const dto = args.object as { __positions?: string[] };
					const allowedPositions = dto.__positions ?? [];

					return allowedPositions
						.map((p) => p.toLowerCase().trim())
						.includes(value.toLowerCase().trim());
				},

				defaultMessage(args: ValidationArguments): string {
					return `The position “${args.value}” is not listed in the Positions file. Add it there or choose a listed position.`;
				},
			},
		});
	};
}
