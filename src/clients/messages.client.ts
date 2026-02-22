import type { Transport } from "../transport.js";
import type {
	Conversation,
	Message,
	OpenConversationParams,
	SendMessageParams,
} from "../types/message.js";
import { poll } from "../utils/polling.js";

const DEFAULT_POLL_INTERVAL = 10_000;

export class MessagesClient {
	constructor(private readonly transport: Transport) {}

	/** Get all conversations for the current user. */
	async getConversations(): Promise<Conversation[]> {
		const data = await this.transport.requestFull("getConversations");
		return (data.conversations ?? []) as Conversation[];
	}

	/** Get messages in a conversation. */
	async getMessages(conversationId: string): Promise<Message[]> {
		const data = await this.transport.requestFull("getMessages", {
			conversationId,
		});
		return (data.messages ?? []) as Message[];
	}

	/** Send a message in a conversation. */
	async send(params: SendMessageParams): Promise<void> {
		this.transport.guard("send", "untested");
		await this.transport.request("sendMessage", params);
	}

	/** Open a new conversation for a child in a frame. */
	async openConversation(
		params: OpenConversationParams,
	): Promise<Conversation> {
		this.transport.guard("openConversation", "untested");
		return this.transport.request<Conversation>("addNewConversation", params);
	}

	/** Check for new messages (single poll). */
	async getNewMessages(): Promise<Message[]> {
		const data = await this.transport.requestFull("getNewMessages");
		return (data.messages ?? []) as Message[];
	}

	/**
	 * Poll for new messages at regular intervals.
	 * Returns an AsyncIterable — use `for await...of` to consume.
	 *
	 * ```ts
	 * const ac = new AbortController();
	 * for await (const msgs of client.messages.pollNewMessages(ac.signal)) {
	 *   console.log(msgs);
	 * }
	 * ```
	 */
	pollNewMessages(
		signal?: AbortSignal,
		intervalMs = DEFAULT_POLL_INTERVAL,
	): AsyncIterable<Message[]> {
		return poll(() => this.getNewMessages(), intervalMs, signal);
	}
}
