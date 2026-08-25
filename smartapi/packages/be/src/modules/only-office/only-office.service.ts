import jwt from "jsonwebtoken";
import {
	EFileType,
	fileTypeToDocumentType,
	OnlyOfficeConfig,
	OnlyOfficeConfigInput,
} from "./only-office.type";
import { getFileTypeFromFileName } from "./document-type.util";

export class OnlyOfficeService {
	private getFileType(fileName: string): EFileType {
		const fileType = getFileTypeFromFileName(fileName);
		if (!fileType) {
			throw new Error(`Unsupported file type: ${fileName}`);
		}
		return fileType;
	}

	private getJwtTokenSecret(): string {
		return process.env.ONLY_OFFICE_JWT_SECRET || "default_secret";
	}

	private generateToken(payload: object): string {
		const jwtSecret = this.getJwtTokenSecret();
		return jwt.sign(payload, jwtSecret, { expiresIn: "1h" });
	}

	private getOwnerConfig(
		userInfo: { id: string; name: string },
		fileInfo: { key: string; url: string; fileType: EFileType; name: string },
	) {
		return {
			document: {
				fileType: fileInfo.fileType,
				key: fileInfo.key,
				title: fileInfo.name,
				url: fileInfo.url,
				permissions: {
					edit: true,
					comment: true,
					copy: true,
					download: true,
					print: true,
					fillForms: true,
					modifyContentControl: true,
					review: true,
					rename: true,
					annotate: true,
					chat: true,
					share: true,
					commentAuthorOnly: false,
				},
			},
			documentType: fileTypeToDocumentType[fileInfo.fileType],
			editorConfig: {
				callbackUrl: process.env.ONLY_OFFICE_CALLBACK_URL,
				user: userInfo,
			},
		};
	}

	private getEditorConfig(): OnlyOfficeConfigInput {
		return {
			fileName: "Editor Document",
			fileUrl: "https://example.com/editor-document",
			fileKey: "editor-document-key",
			user: {
				id: "editor-1",
				name: "Editor User",
			},
		};
	}

	private getViewerConfig(): OnlyOfficeConfigInput {
		return {
			fileName: "Viewer Document",
			fileUrl: "https://example.com/viewer-document",
			fileKey: "viewer-document-key",
			user: {
				id: "viewer-1",
				name: "Viewer User",
			},
		};
	}

	openFile(input: OnlyOfficeConfigInput): OnlyOfficeConfig {
		const fileType = this.getFileType(input.fileName);
		const documentType = fileTypeToDocumentType[fileType];

		const configWithoutToken = {
			document: {
				fileType,
				key: input.fileKey,
				title: input.fileName,
				url: input.fileUrl,
			},
			documentType,
			editorConfig: {
				user: input.user,
				mode: "edit" as any,
			},
			callbackUrl: input.callbackUrl,
		};

		const token = this.generateToken(configWithoutToken);

		return {
			...configWithoutToken,
			token,
		};
	}

	/**
	 * Verify OnlyOffice JWT on saving callback
	 */
	verifyCallback(token: string): any {
		try {
			return jwt.verify(token, this.getJwtTokenSecret());
		} catch (err) {
			throw new Error("Invalid or expired token");
		}
	}

	/**
	 * Handle OnlyOffice save callback data
	 * OnlyOffice sends JSON body like: { status, url, key }
	 */
	handleSaveCallback(body: any, token: string) {
		const verified = this.verifyCallback(token);

		// You can store the updated file URL/key or trigger background processing
		console.log("OnlyOffice callback verified:", verified);
		console.log("Save body:", body);

		// Example response to OnlyOffice
		return { error: 0 }; // 0 = success
	}
}
