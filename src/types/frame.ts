import type { EntityType } from "./enums.js";

export interface Frame {
	id: string;
	name: string;
	email?: string;
	address?: string;
	phoneNumber?: string;
	type?: string;
	ownerAdult?: string;
	profileImg?: string;
	entityType: EntityType;
	allowComments?: boolean;
	showDailySheet?: boolean;
	usingAttendance?: boolean;
	usingMessages?: boolean;
}

export interface FramePeriod {
	id: string;
	dateFrom: string;
	dateTo: string;
	period: string;
	periodStatus: string;
	frame: Frame;
}

export interface SaveFrameParams {
	frameData: Record<string, unknown>;
}

export interface FrameProfile {
	frame: Frame;
	framePeriods: FramePeriod[];
	children: unknown[];
	teachers: unknown[];
}
