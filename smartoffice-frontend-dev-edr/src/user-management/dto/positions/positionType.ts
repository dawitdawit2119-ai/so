export interface PositionTypeDto {
  id: string;
  name: {
    am: string;
    en: string;
  };
  key: string;
  unitId: string;
  canReceiveRecord: boolean;
  canCreateBankRecord?: boolean;
  canAssignRecord: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PositionTypesListResponse {
  count: number;
  items: PositionTypeDto[];
}
