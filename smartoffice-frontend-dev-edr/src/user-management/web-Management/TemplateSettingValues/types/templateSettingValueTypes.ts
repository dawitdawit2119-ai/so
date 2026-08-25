export interface TemplateSettingValue {
  id?: string;
  name?: string;
  templateSettingId: string;
  templateName?: string;
  templateSettingName?: string;
  resourceId: string;
  value: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TemplateSettingValueResponse {
  count: number;
  items: TemplateSettingValue[];
}

export type CreateTemplateSettingValuePayload = Omit<
  TemplateSettingValue,
  "id" | "createdAt" | "updatedAt" | "templateName" | "templateSettingName"
>;
