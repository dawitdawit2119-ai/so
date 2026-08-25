export interface CreateRecordTagPayload {
  name: {
    am: string;
    en: string;
  };
  key: string;
  unitId: string;
}
export interface UpdateRecordTagPayload
  extends Partial<CreateRecordTagPayload> {}

export interface RecordTag {
  createdAt: string;
  updatedAt: string;
  id: string;
  name: {
    am: string;
    en: string;
  };
  key: string;
  unitId: string;
}

export interface RecordTagResponse {
  items: RecordTag[];
  count: number;
}
