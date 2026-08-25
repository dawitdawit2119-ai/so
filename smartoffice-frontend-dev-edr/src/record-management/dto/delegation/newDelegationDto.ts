export interface NewDelegationDto {
  Delegator: string;
  Delegated_ToId: number;
  Delegator_DeptId: number;
  Delegator_Dept_Detail: string;
  Delegator_MIDId: number | null;
  StartDate: string;
  EndDate: string;
  Reason: string;
  isActive: boolean;
  GregorianDate: string;
  EthiopianDate: string;
}
