import {
	ArgumentMetadata,
	BadRequestException,
	Injectable,
	PipeTransform,
	Type,
} from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { InferPolymorphicDto } from "../dtos/chatwoot-webhook.dto";

@Injectable()
export class PolymorphicValidationPipe<
	TKey extends string,
	TMap extends Record<string, Type<any>>,
	TOutput = InferPolymorphicDto<TMap, TKey>,
> implements PipeTransform<any, Promise<TOutput>>
{
	constructor(
		private readonly discriminator: TKey,
		private readonly dtoMap: TMap,
	) {}

	async transform(value: any, metadata: ArgumentMetadata): Promise<TOutput> {
		console.log(value);
		if (!value?.[this.discriminator]) {
			throw new BadRequestException(
				`Missing discriminator field "${this.discriminator}"`,
			);
		}

		const discriminatorValue = value[this.discriminator] as keyof TMap;
		const DtoClass = this.dtoMap[discriminatorValue];

		if (!DtoClass) {
			throw new BadRequestException(
				`Unsupported ${this.discriminator}: ${String(discriminatorValue)}`,
			);
		}

		const dto = plainToInstance(DtoClass, value, {
			enableImplicitConversion: true,
		});

		const errors = await validate(dto);
		if (errors.length > 0) {
			throw new BadRequestException(errors);
		}

		return { ...dto, [this.discriminator]: discriminatorValue } as TOutput;
	}
}
