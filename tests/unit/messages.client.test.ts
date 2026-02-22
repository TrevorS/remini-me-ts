import { beforeEach, describe, expect, it } from "vitest";
import { MessagesClient } from "../../src/clients/messages.client.js";
import {
	asTransport,
	createMockTransport,
	type MockTransport,
} from "../helpers/mock-transport.js";

describe("MessagesClient", () => {
	let transport: MockTransport;
	let messages: MessagesClient;

	beforeEach(() => {
		transport = createMockTransport();
		messages = new MessagesClient(asTransport(transport));
	});

	it("calls getConversations via requestFull", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			conversations: [{ id: "c1" }],
		});
		const result = await messages.getConversations();
		expect(transport.requestFull).toHaveBeenCalledWith("getConversations");
		expect(result).toEqual([{ id: "c1" }]);
	});

	it("calls getMessages via requestFull", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			messages: [{ id: "m1" }],
		});
		const result = await messages.getMessages("c1");
		expect(transport.requestFull).toHaveBeenCalledWith("getMessages", {
			conversationId: "c1",
		});
		expect(result).toEqual([{ id: "m1" }]);
	});

	it("calls sendMessage", async () => {
		await messages.send({ conversationId: "c1", content: "hello" });
		expect(transport.request).toHaveBeenCalledWith("sendMessage", {
			conversationId: "c1",
			content: "hello",
		});
	});

	it("calls addNewConversation", async () => {
		await messages.openConversation({ childId: "ch1", frameId: "f1" });
		expect(transport.request).toHaveBeenCalledWith("addNewConversation", {
			childId: "ch1",
			frameId: "f1",
		});
	});

	it("calls getNewMessages via requestFull", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			messages: [{ id: "m1" }],
		});
		const result = await messages.getNewMessages();
		expect(transport.requestFull).toHaveBeenCalledWith("getNewMessages");
		expect(result).toEqual([{ id: "m1" }]);
	});

	it("pollNewMessages returns an async iterable", async () => {
		const msgs = [{ id: "m1" }];
		transport.requestFull.mockResolvedValue({
			success: true,
			messages: msgs,
		});
		const ac = new AbortController();

		const iter = messages.pollNewMessages(ac.signal, 0)[Symbol.asyncIterator]();

		const first = await iter.next();
		expect(first.done).toBe(false);
		expect(first.value).toEqual(msgs);
		expect(transport.requestFull).toHaveBeenCalledWith("getNewMessages");

		ac.abort();
		const done = await iter.next();
		expect(done.done).toBe(true);
	});
});
