import type { NotificationType } from "./enums.js";

export interface Notification {
	id: string;
	timeCreated: string;
	timeSeen?: string;
	type: NotificationType;
	objectId?: string;
	text?: string;
	creatorEntity?: unknown;
	entityAboutCollection?: unknown[];
}

export interface MarkNotificationsSeenParams {
	usersNotified: string;
	notificationIds: string[];
}
