import { beforeEach, describe, expect, it } from "vitest";
import { FeedClient } from "../../src/clients/feed.client.js";
import {
	asTransport,
	createMockTransport,
	type MockTransport,
} from "../helpers/mock-transport.js";

describe("FeedClient", () => {
	let transport: MockTransport;
	let feed: FeedClient;

	beforeEach(() => {
		transport = createMockTransport();
		feed = new FeedClient(asTransport(transport));
	});

	it("calls showNewsFeed via requestFull with defaults", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			newsFeed: [{ id: "p1" }],
		});
		const result = await feed.getFeed({
			userId: "1",
			userType: 0,
		});
		expect(transport.requestFull).toHaveBeenCalledWith(
			"showNewsFeed",
			expect.objectContaining({
				userId: "1",
				userType: 0,
				getDraft: 1,
				newComments: true,
				pageNum: 1,
				numberOfPosts: 20,
			}),
		);
		expect(result).toEqual([{ id: "p1" }]);
	});

	it("allows overriding showNewsFeed defaults", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			newsFeed: [],
		});
		await feed.getFeed({
			userId: "1",
			userType: 0,
			pageNum: 3,
			numberOfPosts: 50,
		});
		expect(transport.requestFull).toHaveBeenCalledWith(
			"showNewsFeed",
			expect.objectContaining({
				pageNum: 3,
				numberOfPosts: 50,
			}),
		);
	});

	it("calls editPost", async () => {
		await feed.editPost({ postId: "p1", creatorAdultId: "a1" });
		expect(transport.request).toHaveBeenCalledWith("editPost", {
			postId: "p1",
			creatorAdultId: "a1",
		});
	});

	it("calls deletePost", async () => {
		await feed.deletePost("p1", "a1");
		expect(transport.request).toHaveBeenCalledWith("deletePost", {
			postId: "p1",
			adultId: "a1",
			deleteGroup: undefined,
		});
	});

	it("calls getEntities", async () => {
		await feed.getEntities("adult", "1");
		expect(transport.request).toHaveBeenCalledWith("getEntities", {
			type: "adult",
			id: "1",
		});
	});

	it("calls getTagsOfEntities with entities and userType", async () => {
		await feed.getTags(["c1", "c2"], "adult");
		expect(transport.request).toHaveBeenCalledWith("getTagsOfEntities", {
			entities: ["c1", "c2"],
			userType: "adult",
		});
	});

	it("calls addTags", async () => {
		await feed.addTagToEntities({
			tagNames: ["fun"],
			entities: ["e1"],
		});
		expect(transport.request).toHaveBeenCalledWith("addTags", {
			tagNames: ["fun"],
			entities: ["e1"],
		});
	});
});
