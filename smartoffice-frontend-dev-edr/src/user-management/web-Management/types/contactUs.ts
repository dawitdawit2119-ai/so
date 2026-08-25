export interface CreateContactUsPayload {
  id?: string;
  type: string;
  name: {
    am: string;
    en: string;
  };
  value: string;
  sortOrder?: number;
  isActive: boolean;
}

export interface ContactUsItem {
  amharicCreatedAt: any;
  createdAt: string;
  updatedAt: string;
  id: string;
  type: string;
  name: {
    am: string;
    en: string;
  };
  value: string;
  sortOrder?: number;
  isActive: boolean;
}
export interface ContactUsFormData {
  nameEn: string;
  nameAm: string;
  value: string;
  type: string;
  isActive: boolean;
}
export interface ContactUsList {
  label: string;
  value: string;
}
export interface ContactUsResponse {
  count: number;
  items: ContactUsItem[];
}
