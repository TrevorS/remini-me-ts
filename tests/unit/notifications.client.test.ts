import { beforeEach, describe, expect, it } from "vitest";
import { NotificationsClient } from "../../src/clients/notifications.client.js";
import {
	asTransport,
	createMockTransport,
	type MockTransport,
} from "../helpers/mock-transport.js";

describe("NotificationsClient", () => {
	let transport: MockTransport;
	let notifications: NotificationsClient;

	beforeEach(() => {
		transport = createMockTransport();
		notifications = new NotificationsClient(asTransport(transport));
	});

	it("calls getNotificationsOfAdult with adultIds array via requestFull", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			notifications: { "1": { id: "1", text: "hello" } },
		});
		const result = await notifications.getNotifications("42");
		expect(transport.requestFull).toHaveBeenCalledWith(
			"getNotificationsOfAdult",
			{ adultIds: ["42"] },
		);
		expect(result).toEqual({ "1": { id: "1", text: "hello" } });
	});

	it("calls updateNotifications", async () => {
		await notifications.markSeen({
			usersNotified: "u1",
			notificationIds: ["n1", "n2"],
		});
		expect(transport.request).toHaveBeenCalledWith("updateNotifications", {
			usersNotified: "u1",
			notificationIds: ["n1", "n2"],
		});
	});

	it("calls pushNotificationRecieved (with API typo)", async () => {
		await notifications.pushNotificationReceived("n1");
		expect(transport.request).toHaveBeenCalledWith("pushNotificationRecieved", {
			notificationId: "n1",
		});
	});

	it("calls getAdultShowMessage", async () => {
		await notifications.getShowMessage();
		expect(transport.request).toHaveBeenCalledWith("getAdultShowMessage");
	});
});
