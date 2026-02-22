import type { EntityType, GenderType } from "./enums.js";

export interface Child {
	id: string;
	firstName: string;
	lastName: string;
	birthDate?: string;
	gender?: GenderType;
	attendanceStatus?: number;
	attendanceDateTime?: string;
	profileImg?: string;
	entityType: EntityType;
}

export interface SaveChildParams {
	parentId: string;
	fName: string;
	lName: string;
	gender: GenderType;
	birthdate: string;
	framePeriodId?: string;
	dcBase64Image?: string;
}

export interface EditChildParams {
	childId: string;
	firstName?: string;
	lastName?: string;
	birthDate?: string;
	profileImage?: string;
}

export interface ChildExtendedInfo {
	childId: string;
	[key: string]: unknown;
}

export interface ChildContact {
	id?: string;
	childId: string;
	[key: string]: unknown;
}

export interface ChildImmunization {
	id?: string;
	childId: string;
	[key: string]: unknown;
}
