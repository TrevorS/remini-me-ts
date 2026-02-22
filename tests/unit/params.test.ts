import { describe, expect, it } from "vitest";
import { buildBody, serializeParams } from "../../src/utils/params.js";

describe("serializeParams", () => {
	it("serializes flat key-value pairs", () => {
		const result = serializeParams({ id: "123", date: "2026-01-15" });
		expect(result).toBe("params%5Bid%5D=123&params%5Bdate%5D=2026-01-15");
	});

	it("serializes nested objects with bracket notation", () => {
		const result = serializeParams({
			attendance: { childId: "5", status: "1" },
		});
		expect(result).toBe(
			"params%5Battendance%5D%5BchildId%5D=5&params%5Battendance%5D%5Bstatus%5D=1",
		);
	});

	it("serializes arrays with indexed brackets", () => {
		const result = serializeParams({ notificationIds: ["a", "b", "c"] });
		expect(result).toBe(
			"params%5BnotificationIds%5D%5B0%5D=a&params%5BnotificationIds%5D%5B1%5D=b&params%5BnotificationIds%5D%5B2%5D=c",
		);
	});

	it("handles numeric values", () => {
		const result = serializeParams({ pageNum: 1, numberOfPosts: 20 });
		expect(result).toBe("params%5BpageNum%5D=1&params%5BnumberOfPosts%5D=20");
	});

	it("handles boolean values", () => {
		const result = serializeParams({ getDraft: true, newComments: false });
		expect(result).toBe(
			"params%5BgetDraft%5D=true&params%5BnewComments%5D=false",
		);
	});

	it("skips null and undefined values", () => {
		const result = serializeParams({
			id: "1",
			name: null,
			missing: undefined,
		});
		expect(result).toBe("params%5Bid%5D=1");
	});

	it("returns empty string for empty params", () => {
		const result = serializeParams({});
		expect(result).toBe("");
	});

	it("handles deeply nested objects", () => {
		const result = serializeParams({ a: { b: { c: "deep" } } });
		expect(result).toBe("params%5Ba%5D%5Bb%5D%5Bc%5D=deep");
	});

	it("handles arrays of objects", () => {
		const result = serializeParams({
			entities: [{ id: "1" }, { id: "2" }],
		});
		expect(result).toBe(
			"params%5Bentities%5D%5B0%5D%5Bid%5D=1&params%5Bentities%5D%5B1%5D%5Bid%5D=2",
		);
	});

	it("decodes to correct bracket notation", () => {
		const result = serializeParams({ id: "123" });
		expect(decodeURIComponent(result)).toBe("params[id]=123");
	});

	it("decodes arrays to correct indexed bracket notation", () => {
		const result = serializeParams({ ids: ["x", "y"] });
		expect(decodeURIComponent(result)).toBe(
			"params[ids][0]=x&params[ids][1]=y",
		);
	});
});

describe("buildBody", () => {
	it("combines functionName with params", () => {
		const result = buildBody("getAdultProfile", { id: "123" });
		expect(result).toBe("functionName=getAdultProfile&params%5Bid%5D=123");
	});

	it("returns just functionName when params are empty", () => {
		const result = buildBody("checkForSession", {});
		expect(result).toBe("functionName=checkForSession");
	});

	it("encodes special characters in functionName", () => {
		const result = buildBody("some function", {});
		expect(result).toBe("functionName=some%20function");
	});
});
