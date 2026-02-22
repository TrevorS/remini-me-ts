import { beforeEach, describe, expect, it } from "vitest";
import { ChildrenClient } from "../../src/clients/children.client.js";
import {
	asTransport,
	createMockTransport,
	type MockTransport,
} from "../helpers/mock-transport.js";

describe("ChildrenClient", () => {
	let transport: MockTransport;
	let children: ChildrenClient;

	beforeEach(() => {
		transport = createMockTransport();
		children = new ChildrenClient(asTransport(transport));
	});

	it("calls addChild", async () => {
		await children.create({
			parentId: "1",
			fName: "Emma",
			lName: "Doe",
			gender: "girl",
			birthdate: "2020-05-01",
		});
		expect(transport.request).toHaveBeenCalledWith(
			"addChild",
			expect.objectContaining({ fName: "Emma" }),
		);
	});

	it("calls editDetails for child", async () => {
		await children.edit({ childId: "5", firstName: "Updated" });
		expect(transport.request).toHaveBeenCalledWith("editDetails", {
			childId: "5",
			firstName: "Updated",
		});
	});

	it("calls removeChild", async () => {
		await children.remove("5");
		expect(transport.request).toHaveBeenCalledWith("removeChild", {
			childId: "5",
		});
	});

	it("calls showChildProfile via requestFull with id param", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			child: { id: 5, firstName: "Test" },
		});
		const result = await children.getProfile("5");
		expect(transport.requestFull).toHaveBeenCalledWith("showChildProfile", {
			id: "5",
		});
		expect(result).toEqual({ id: 5, firstName: "Test" });
	});

	it("calls getChildExtendedInfo", async () => {
		await children.getExtendedInfo("5");
		expect(transport.request).toHaveBeenCalledWith("getChildExtendedInfo", {
			childId: "5",
		});
	});

	it("calls copyChildToAnotherClass", async () => {
		await children.copyToClass("5", "fp1");
		expect(transport.request).toHaveBeenCalledWith("copyChildToAnotherClass", {
			childId: "5",
			targetFramePeriodId: "fp1",
		});
	});

	it("calls switchClassOfChild", async () => {
		await children.switchClass("5", "fp2");
		expect(transport.request).toHaveBeenCalledWith("switchClassOfChild", {
			childId: "5",
			targetFramePeriodId: "fp2",
		});
	});
});
