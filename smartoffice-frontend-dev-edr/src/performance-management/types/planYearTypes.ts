export interface PlanYear {
  id: string;
  year: number;
  name: {
    am: string;
    en: string;
  };
  description?: {
    am: string;
    en: string;
  };
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePlanYearDto {
  id?: string;
  year: number;
  name: {
    am: string;
    en: string;
  };
  description?: {
    am: string;
    en: string;
  };
  organizationId?: string;
}

export interface PlanYearFormValues {
  year: number;
  nameAm: string;
  nameEn: string;
  descriptionAm?: string;
  descriptionEn?: string;
  organizationId?: string;
}
