import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";

export interface IGetOrgStr {
	Name: string;
	Path: string;
	Level: number;
	Guid: string;
}

export interface InMemoryDepartment {
	key: string;
	name: LocaleValidationDto;
	guid: string;
	children: InMemoryDepartment[];
	parent?: InMemoryDepartment;
}

export interface IGetOUUsers {
	Description: string;
	DisplayName: string;
	DistinguishedName: string;
	Guid: string;
	Name: string;
	SamAccountName: string;
	UserPrincipalName: string;
}
