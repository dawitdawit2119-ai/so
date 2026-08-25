import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import {
	ValidatorConstraint,
	ValidatorConstraintInterface,
	ValidationArguments,
	registerDecorator,
	ValidationOptions,
} from "class-validator";
import { SystemConfiguration } from "@/so/entities/iam/system-configuration/system-configuration.entity";

@Injectable()
@ValidatorConstraint({ name: "isPasswordLengthValid", async: true })
export class PasswordLengthConstraint implements ValidatorConstraintInterface {
	private readonly results = new WeakMap<object, "too_short" | "too_long">();

	constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

	async validate(value: string, args: ValidationArguments): Promise<boolean> {
		const config = await this.dataSource
			.getRepository(SystemConfiguration)
			.findOne({ where: {} });
		if (!config) return true;
		if (value.length < config.minimumPasswordLength) {
			this.results.set(args.object, "too_short");
			return false;
		}
		if (value.length > config.maximumPasswordLength) {
			this.results.set(args.object, "too_long");
			return false;
		}
		return true;
	}

	defaultMessage(args: ValidationArguments): string {
		return this.results.get(args.object) === "too_short"
			? "password_too_short"
			: "password_too_long";
	}
}

export function IsPasswordLengthValid(options?: ValidationOptions) {
	return (object: object, propertyName: string) =>
		registerDecorator({
			target: object.constructor,
			propertyName,
			options,
			validator: PasswordLengthConstraint,
		});
}
