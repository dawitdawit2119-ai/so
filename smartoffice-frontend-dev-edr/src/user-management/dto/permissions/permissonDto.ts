export interface PermissionName {
  am: string;
  en: string;
}

export interface PermissionDto {
  id: string;
  key: string;
  name: PermissionName;
  createdAt: string;
  updatedAt: string;
}

export interface PermissionListResponse {
  count: number;
  items: PermissionDto[];
}
