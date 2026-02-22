import type { AttendanceStatus } from "./enums.js";

export interface AttendanceRecord {
	status: AttendanceStatus;
	periodFrameId: string;
	frameName: string;
	dateTime: string;
	childId: string;
	adultId: string;
	reporterName: string;
	statusName: string;
	excuse_status?: string;
}

export interface CloseClassParams {
	frameIds: string[];
	closureDate: string;
	attendanceStatusId: number;
	isPartiallyClosed: 0 | 1;
	startTime?: string;
}

export interface AttendanceReportParams {
	childId: string;
	status: AttendanceStatus;
	periodFrameId: string;
	dateTime?: string;
}
