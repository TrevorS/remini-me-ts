export interface Conversation {
	id: string;
	participants: unknown[];
	lastMessage?: Message;
	unreadCount?: number;
}

export interface Message {
	id: string;
	conversationId: string;
	senderId: string;
	content: string;
	timestamp: string;
}

export interface SendMessageParams {
	conversationId: string;
	content: string;
}

export interface OpenConversationParams {
	childId: string;
	frameId: string;
}
