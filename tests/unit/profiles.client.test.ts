import { beforeEach, describe, expect, it } from "vitest";
import { ProfilesClient } from "../../src/clients/profiles.client.js";
import {
	asTransport,
	createMockTransport,
	type MockTransport,
} from "../helpers/mock-transport.js";

describe("ProfilesClient", () => {
	let transport: MockTransport;
	let profiles: ProfilesClient;

	beforeEach(() => {
		transport = createMockTransport();
		profiles = new ProfilesClient(asTransport(transport));
	});

	it("calls showAdultProfile via requestFull", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			user: { id: 123 },
		});
		await profiles.getProfile("123", "2026-01-15");
		expect(transport.requestFull).toHaveBeenCalledWith("showAdultProfile", {
			id: "123",
			date: "2026-01-15",
		});
	});

	it("calls getAdultDetails", async () => {
		await profiles.getDetails("42");
		expect(transport.request).toHaveBeenCalledWith("getAdultDetails", {
			userId: "42",
		});
	});

	it("calls editDetails for adult update", async () => {
		await profiles.update({ id: "1", firstName: "New" });
		expect(transport.request).toHaveBeenCalledWith("editDetails", {
			id: "1",
			firstName: "New",
		});
	});

	it("calls getAllChildrenForTeacher via requestFull", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			children: [],
			parents: [],
			classes: [],
			allFields: [],
		});
		const result = await profiles.getActiveUserChildren();
		expect(transport.requestFull).toHaveBeenCalledWith(
			"getAllChildrenForTeacher",
		);
		expect(result.children).toEqual([]);
	});

	it("calls getAdultParameters", async () => {
		await profiles.getParameters();
		expect(transport.request).toHaveBeenCalledWith("getAdultParameters");
	});
});
