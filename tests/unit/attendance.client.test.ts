import { beforeEach, describe, expect, it } from "vitest";
import { AttendanceClient } from "../../src/clients/attendance.client.js";
import {
	asTransport,
	createMockTransport,
	type MockTransport,
} from "../helpers/mock-transport.js";

describe("AttendanceClient", () => {
	let transport: MockTransport;
	let attendance: AttendanceClient;

	beforeEach(() => {
		transport = createMockTransport();
		attendance = new AttendanceClient(asTransport(transport));
	});

	it("calls getAttendance via requestFull", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			attendance: [{ childId: "1", status: "present" }],
		});
		const result = await attendance.getAttendance("f1", "2026-01-15");
		expect(transport.requestFull).toHaveBeenCalledWith("getAttendance", {
			frameId: "f1",
			date: "2026-01-15",
		});
		expect(result).toEqual([{ childId: "1", status: "present" }]);
	});

	it("calls checkTeacherAttendanceCode", async () => {
		await attendance.checkTeacherCode("ABC");
		expect(transport.request).toHaveBeenCalledWith(
			"checkTeacherAttendanceCode",
			{ code: "ABC" },
		);
	});

	it("calls checkParentAttendanceCode", async () => {
		await attendance.checkParentCode("XYZ");
		expect(transport.request).toHaveBeenCalledWith(
			"checkParentAttendanceCode",
			{ code: "XYZ" },
		);
	});
});
