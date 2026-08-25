import { Controller, Put, Param, Req, RawBodyRequest } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { PRESIGNED_CALLBACK_SEPARATOR } from "@/so/modules/minio/minio.type";
import { ClamavService } from "./clamav.service";

@ApiTags("ClamAV Controller")
@Controller("upload")
export class ClamavController {
	constructor(private readonly clamavService: ClamavService) {}

	@Put("scan/:filePath")
	async uploadAvatar(
		@Param("filePath") filePath: string,
		@Req() req: RawBodyRequest<Request>,
	) {
		const file = req.body;
		const { encodedFilePath, callbackUrl } =
			this.extractUploadContext(filePath);

		if (!file) {
			throw new Error("Empty upload body");
		}

		return await this.clamavService.processAvatarUpload(
			file,
			encodedFilePath,
			callbackUrl,
			req,
		);
	}

	private extractUploadContext(filePath: string): {
		encodedFilePath: string;
		callbackUrl?: string;
	} {
		const separatorIndex = filePath.indexOf(PRESIGNED_CALLBACK_SEPARATOR);

		if (separatorIndex < 0) {
			return { encodedFilePath: filePath };
		}

		const encodedFilePath = filePath.slice(0, separatorIndex);
		const encodedCallbackUrl = filePath.slice(
			separatorIndex + PRESIGNED_CALLBACK_SEPARATOR.length,
		);

		return {
			encodedFilePath,
			callbackUrl: encodedCallbackUrl
				? decodeURIComponent(encodedCallbackUrl)
				: undefined,
		};
	}
}
