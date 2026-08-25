import { registerDecorator, ValidationOptions } from "class-validator";

export function MaxFileSize(
	max: number,
	validationOptions?: ValidationOptions,
) {
	return function (object: Object, propertyName: string) {
		registerDecorator({
			name: "maxFileSize",
			target: object.constructor,
			propertyName,
			constraints: [max],
			options: validationOptions || {
				message: `File size must be less than ${max >= 1024 * 1024 ? max / (1024 * 1024) : max >= 1024 ? max / 1024 : max} ${max >= 1024 * 1024 ? "MB" : max >= 1024 ? "KB" : "bytes"}`,
			},
			validator: {
				validate(value: File) {
					return !value?.size || value.size <= max;
				},
			},
		});
	};
}
