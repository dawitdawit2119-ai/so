export interface CreateModulesPayload {
  id?: string;
  label: {
    am: string;
    en: string;
  };
  description: {
    am: string;
    en: string;
  };
  link: string;
  sortOrder?: number;
  isActive: boolean;
}

export interface ModulesItem {
  amharicCreatedAt: any;
  createdAt: string;
  updatedAt: string;
  id: string;
  label: {
    am: string;
    en: string;
  };
  description: {
    am: string;
    en: string;
  };
  link: string;
  sortOrder?: number;
  isActive: boolean;
}
export interface ModulesFormData {
  labelEn: string;
  labelAm: string;
  descriptionEn: string;
  descriptionAm: string;
  link: string;
  isActive: boolean;
}
export interface ModulesResponse {
  count: number;
  items: ModulesItem[];
}
