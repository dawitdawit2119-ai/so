import { MinioFileOptions, EBase64Type } from "@/so/modules/minio/minio.type";
import { resolveUploadContentType } from "@/so/modules/minio/upload-content-type.util";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEnum, IsNotEmpty } from "class-validator";

/** DMS upload payload — accepts browser/catalog MIME aliases, normalizes to {@link EBase64Type}. */
export class DmsUploadFileInfoDto extends MinioFileOptions {
	@ApiProperty({ enum: EBase64Type })
	@Transform(({ value, obj }) => {
		try {
			return resolveUploadContentType({
				contentType: value,
				fileName: obj?.fileName,
				originalname: obj?.originalname,
			});
		} catch {
			return value;
		}
	})
	@IsEnum(EBase64Type)
	@IsNotEmpty()
	declare contentType: EBase64Type;
}
