export interface UnitDto {
  id: string;
  name: UnitName;
  key: string;
  organizationId: string;
  parentUnitId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UnitName {
  am: string;
  en: string;
}
