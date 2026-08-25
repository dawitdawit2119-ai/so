export interface CreateVisionPayload {
  id?: string;
  visionTitle: {
    am: string;
    en: string;
  };
  visionDescription: {
    am: string;
    en: string;
  };
  sortOrder?: number;
  isActive: boolean;
}

export interface VisionItem {
  amharicCreatedAt: any;
  createdAt: string;
  updatedAt: string;
  id: string;
  visionTitle: {
    am: string;
    en: string;
  };
  visionDescription: {
    am: string;
    en: string;
  };
  sortOrder?: number;
  isActive: false;
}
export interface VisionFormData {
  visionTitleEn: string;
  visionTitleAm: string;
  visionDescriptionAm: string;
  visionDescriptionEn: string;
  isActive: boolean;
}
export interface VisionResponse {
  count: number;
  items: VisionItem[];
}
