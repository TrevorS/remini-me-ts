import type { Transport } from "../transport.js";
import type { AttendanceRecord } from "../types/attendance.js";

export class AttendanceClient {
	constructor(private readonly transport: Transport) {}

	/** Get attendance records. */
	async getAttendance(
		frameId: string,
		date?: string,
	): Promise<AttendanceRecord[]> {
		this.transport.guard("getAttendance", "broken");
		const data = await this.transport.requestFull("getAttendance", {
			frameId,
			date,
		});
		return (data.attendance ?? []) as AttendanceRecord[];
	}

	/** Check a teacher's attendance code. */
	async checkTeacherCode(code: string): Promise<unknown> {
		this.transport.guard("checkTeacherCode", "untested");
		return this.transport.request("checkTeacherAttendanceCode", { code });
	}

	/** Check a parent's attendance code. */
	async checkParentCode(code: string): Promise<unknown> {
		this.transport.guard("checkParentCode", "untested");
		return this.transport.request("checkParentAttendanceCode", { code });
	}

	/** Generate a kiosk attendance report. */
	async kioskReport(params: Record<string, unknown>): Promise<unknown> {
		this.transport.guard("kioskReport", "untested");
		return this.transport.request("reportAttendance", params);
	}
}
