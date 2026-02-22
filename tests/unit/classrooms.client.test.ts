import { beforeEach, describe, expect, it } from "vitest";
import { ClassroomsClient } from "../../src/clients/classrooms.client.js";
import {
	asTransport,
	createMockTransport,
	type MockTransport,
} from "../helpers/mock-transport.js";

describe("ClassroomsClient", () => {
	let transport: MockTransport;
	let classrooms: ClassroomsClient;

	beforeEach(() => {
		transport = createMockTransport();
		classrooms = new ClassroomsClient(asTransport(transport));
	});

	it("calls insertKindergarten", async () => {
		await classrooms.create({ frameData: { name: "Room A" } });
		expect(transport.request).toHaveBeenCalledWith("insertKindergarten", {
			frameData: { name: "Room A" },
		});
	});

	it("calls showFrameProfile via requestFull", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			frame: { id: "f1" },
		});
		await classrooms.getProfile("f1");
		expect(transport.requestFull).toHaveBeenCalledWith("showFrameProfile", {
			frameId: "f1",
		});
	});

	it("calls showAllFrames", async () => {
		await classrooms.getAll();
		expect(transport.request).toHaveBeenCalledWith("showAllFrames");
	});

	it("calls showTeacherFramePeriods", async () => {
		await classrooms.getTeacherFramePeriods("t1");
		expect(transport.request).toHaveBeenCalledWith("showTeacherFramePeriods", {
			teacherId: "t1",
		});
	});

	it("calls getFrameParents", async () => {
		await classrooms.getAllParents("f1");
		expect(transport.request).toHaveBeenCalledWith("getFrameParents", {
			frameId: "f1",
		});
	});

	it("calls openNewFrameYear", async () => {
		await classrooms.openNewFrameYear("f1");
		expect(transport.request).toHaveBeenCalledWith("openNewFrameYear", {
			frameId: "f1",
		});
	});
});
