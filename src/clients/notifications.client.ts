import type { Transport } from "../transport.js";
import type {
	MarkNotificationsSeenParams,
	Notification,
} from "../types/notification.js";

export class NotificationsClient {
	constructor(private readonly transport: Transport) {}

	/** Get notifications for the given adult. */
	async getNotifications(
		adultId: string,
	): Promise<Record<string, Notification>> {
		const data = await this.transport.requestFull("getNotificationsOfAdult", {
			adultIds: [adultId],
		});
		return (data.notifications ?? {}) as Record<string, Notification>;
	}

	/** Mark notifications as seen. */
	async markSeen(params: MarkNotificationsSeenParams): Promise<void> {
		this.transport.guard("markSeen", "untested");
		await this.transport.request("updateNotifications", params);
	}

	/**
	 * Acknowledge a push notification was received.
	 * Note: The API method name contains a typo ("Recieved").
	 */
	async pushNotificationReceived(notificationId: string): Promise<void> {
		this.transport.guard("pushNotificationReceived", "untested");
		await this.transport.request("pushNotificationRecieved", {
			notificationId,
		});
	}

	/** Get a show-message notification for the current user. */
	async getShowMessage(): Promise<unknown> {
		this.transport.guard("getShowMessage", "untested");
		return this.transport.request("getAdultShowMessage");
	}
}
