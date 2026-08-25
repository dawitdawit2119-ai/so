export interface ApplicationName {
  am: string;
  en: string;
}

export interface ApplicationDto {
  id: string;
  key: string;
  name: ApplicationName;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationListResponse {
  count: number;
  items: ApplicationDto[];
}
