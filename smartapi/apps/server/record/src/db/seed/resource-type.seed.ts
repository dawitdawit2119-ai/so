import { ResourceType } from "@/so/entities/record/template/resource_type.entity";

export enum ResourceTypeKey {
	STYLE = "style",
	FONT = "font",
	IMAGE = "image",
	ICON = "icon",
}

export const resourceTypeSeed: Partial<ResourceType>[] = [
	{
		id: "019c4794-ad6f-70f5-b173-7ab578a9abbd",
		code: ResourceTypeKey.STYLE,
		name: {
			en: "Style",
			am: "ስትይል",
		},
		description: {
			en: "Style",
			am: "ስትይል",
		},
	},
	{
		id: "019c4794-c53d-711d-8e2a-aec308a644b2",
		code: ResourceTypeKey.FONT,
		name: {
			en: "Font",
			am: "ፎንት",
		},
		description: {
			en: "Font",
			am: "ፎንት",
		},
	},
	{
		id: "019c4794-c53d-711d-8e2a-aec308a644b3",
		code: ResourceTypeKey.IMAGE,
		name: {
			en: "Image",
			am: "ምስል",
		},
		description: {
			en: "Image",
			am: "ምስል",
		},
	},
	{
		id: "019c4794-c53d-711d-8e2a-aec308a644b4",
		code: ResourceTypeKey.ICON,
		name: {
			en: "Icon",
			am: "ምልክት",
		},
		description: {
			en: "Icon",
			am: "ምልክት",
		},
	},
];
