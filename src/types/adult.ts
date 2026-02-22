import type { EntityType } from "./enums.js";

export interface Adult {
	id: string;
	email: string;
	firstName: string;
	lastName: string;
	phoneNumber?: string;
	facebookId?: string;
	seenIntro?: number;
	profileImg?: string;
	entityType: EntityType;
	status?: string;
	lastUpdateTime?: string;
}

export interface AdultProfile {
	adult: Adult;
	children: unknown[];
	frames: unknown[];
	framePeriods: unknown[];
	tags: unknown[];
}

export interface ActiveUserChildrenResponse {
	children: {
		id: number;
		firstName: string;
		lastName: string;
		childName: string;
		birthdate: string;
		img: string;
	}[];
	parents: unknown[];
	classes: {
		childId: number;
		frameId: number;
		className: string;
		period: number;
	}[];
	allFields: unknown[];
}

export interface UpdateAdultParams {
	id: string;
	firstName?: string;
	lastName?: string;
	email?: string;
	phoneNumber?: string;
	pcode?: string;
	profileImage?: string;
}
