import {
	ValidationArguments,
	ValidationOptions,
	registerDecorator,
} from "class-validator";

export function PositionTypeIsValid(validationOptions?: ValidationOptions) {
	return (dtoInstance: object, propertyName: string) => {
		registerDecorator({
			name: "PositionTypeIsValid",
			target: dtoInstance.constructor,
			propertyName,
			options: validationOptions,
			validator: {
				validate(value: unknown, args: ValidationArguments): boolean {
					if (value == null || typeof value !== "string") return true;

					const dto = args.object as { __positionTypes?: string[] };

					const allowedTypes = dto.__positionTypes ?? [];
					return allowedTypes
						.map((type) => type.toLowerCase().trim())
						.includes(value.toLowerCase().trim());
				},

				defaultMessage(args: ValidationArguments): string {
					return `The position type “${args.value}” is not available for this unit. Choose an available position type or leave this field blank.`;
				},
			},
		});
	};
}
