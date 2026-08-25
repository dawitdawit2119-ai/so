import {
	registerDecorator,
	ValidationOptions,
	ValidationArguments,
} from "class-validator";

export function IsEndTimeAfterStartTime(
	property: string,
	validationOptions?: ValidationOptions,
) {
	return (object: Record<string, any>, propertyName: string) => {
		registerDecorator({
			name: "isEndTimeAfterStartTime",
			target: object.constructor,
			propertyName: propertyName,
			options: validationOptions,
			constraints: [property],
			validator: {
				validate(value: any, args: ValidationArguments) {
					const [relatedPropertyName] = args.constraints;
					const startTime = (args.object as any)[relatedPropertyName];

					if (!startTime || !value) return true;

					const [startH, startM] = startTime.split(":").map(Number);
					const [endH, endM] = value.split(":").map(Number);

					return endH > startH || (endH === startH && endM > startM);
				},
				defaultMessage(args: ValidationArguments) {
					return `${args.property} must be after ${args.constraints[0]}`;
				},
			},
		});
	};
}
