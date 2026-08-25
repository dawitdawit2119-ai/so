export enum RecordType {
  External = "External",
  Bank = "Bank",
  Internal = "Internal",
  InternalMemo = "Internal Memo",
}

export enum InitiationType {
  Self = "self",
  Team = "team",
}

export interface KeyValue {
  employeePositionId?: string;
  label: string;
  value: string;
}
