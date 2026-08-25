export interface PositionDto {
  createdAt: string;
  updatedAt: string;
  id: string;
  name: {
    am: string;
    en: string;
  };
  key: string;
  parentPositionId: string | null;
  unitId: string;
  organizationId: string;
  projectId: string | null;
  subPositions: PositionDto[];
  positionTypeId: string;
}
