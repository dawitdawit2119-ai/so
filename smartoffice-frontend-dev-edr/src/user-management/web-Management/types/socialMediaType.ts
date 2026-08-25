export interface CreateSocialMediaPayload {
  id?: string;
  type: string;
  name: {
    am: string;
    en: string;
  };
  link: string;
  sortOrder?: number;
  isActive: boolean;
}

export interface SocialMediaItem {
  amharicCreatedAt: any;
  createdAt: string;
  updatedAt: string;
  id: string;
  type: string;
  name: {
    am: string;
    en: string;
  };
  link: string;
  sortOrder?: number;
  isActive: boolean;
}
export interface SocialMediaFormData {
  nameEn: string;
  nameAm: string;
  link: string;
  type: string;
  isActive: boolean;
}
export interface socialMediaList {
  label: string;
  value: string;
}

export interface SocialMediaResponse {
  count: number;
  items: SocialMediaItem[];
}
