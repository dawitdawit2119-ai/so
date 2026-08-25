export interface BaseUploadDto {
  fileInfo: {
    fileName: string;
    originalname: string;
    contentType: string;
    fileType: string;
    size: number;
  };
  name: {
    am: string;
    en: string;
  };
}

export interface UploadSignatureDto extends BaseUploadDto {
  employeeId: string;
}

export interface UploadTeeterDto extends BaseUploadDto {
  employeePositionId: string;
}
