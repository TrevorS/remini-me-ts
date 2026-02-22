import { beforeEach, describe, expect, it } from "vitest";
import { CalendarClient } from "../../src/clients/calendar.client.js";
import {
	asTransport,
	createMockTransport,
	type MockTransport,
} from "../helpers/mock-transport.js";

describe("CalendarClient", () => {
	let transport: MockTransport;
	let calendar: CalendarClient;

	beforeEach(() => {
		transport = createMockTransport();
		calendar = new CalendarClient(asTransport(transport));
	});

	it("calls getEvents via requestFull", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			events: [{ id: "e1" }],
		});
		const result = await calendar.getEvents("f1");
		expect(transport.requestFull).toHaveBeenCalledWith("getEvents", {
			frameId: "f1",
		});
		expect(result).toEqual([{ id: "e1" }]);
	});

	it("calls addNewEvent", async () => {
		await calendar.addEvent({
			title: "Field trip",
			startDate: "2026-03-01",
			endDate: "2026-03-01",
		});
		expect(transport.request).toHaveBeenCalledWith(
			"addNewEvent",
			expect.objectContaining({ title: "Field trip" }),
		);
	});

	it("calls editEvent", async () => {
		await calendar.editEvent({ id: "e1", title: "Updated" });
		expect(transport.request).toHaveBeenCalledWith("editEvent", {
			id: "e1",
			title: "Updated",
		});
	});

	it("calls removeEvent", async () => {
		await calendar.removeEvent("e1");
		expect(transport.request).toHaveBeenCalledWith("removeEvent", {
			eventId: "e1",
		});
	});
});
