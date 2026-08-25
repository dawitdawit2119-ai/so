export interface GroupRole {
  groupName: string;
  role: Role;
}

export enum Role {
  User = "User",
  RecordOfficers = "Record Officers",
  RecordApprovers = "Record Approvers",
  RecordManagers = "Record Managers",
  ExternalRecordManagers = "External Record Managers",
}
