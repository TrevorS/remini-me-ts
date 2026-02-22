import {
	AttendanceClient,
	AuthClient,
	CalendarClient,
	ChildrenClient,
	ClassroomsClient,
	FeedClient,
	MessagesClient,
	NotificationsClient,
	ProfilesClient,
} from "./clients/index.js";
import { Session } from "./session.js";
import { Transport } from "./transport.js";
import type { ReminiConfig } from "./types/common.js";

export class ReminiClient {
	readonly auth: AuthClient;
	readonly profiles: ProfilesClient;
	readonly children: ChildrenClient;
	readonly classrooms: ClassroomsClient;
	readonly feed: FeedClient;
	readonly messages: MessagesClient;
	readonly attendance: AttendanceClient;
	readonly calendar: CalendarClient;
	readonly notifications: NotificationsClient;

	private readonly session: Session;

	constructor(config: ReminiConfig = {}) {
		this.session = new Session();

		if (config.languageId) {
			// Pre-set language before auth so it carries through
			this.session.set({
				activeUserId: "",
				rsid: "",
				languageId: config.languageId,
			});
		}

		const transport = new Transport(this.session, {
			baseUrl: config.baseUrl,
			fetch: config.fetch,
			timeout: config.timeout,
			strict: config.strict,
		});

		this.auth = new AuthClient(transport, this.session);
		this.profiles = new ProfilesClient(transport);
		this.children = new ChildrenClient(transport);
		this.classrooms = new ClassroomsClient(transport);
		this.feed = new FeedClient(transport);
		this.messages = new MessagesClient(transport);
		this.attendance = new AttendanceClient(transport);
		this.calendar = new CalendarClient(transport);
		this.notifications = new NotificationsClient(transport);
	}

	/** Whether the client has an active session. */
	get isAuthenticated(): boolean {
		return this.session.isAuthenticated;
	}

	/** Register a callback for session state changes. Returns an unsubscribe function. */
	onSessionChange(
		handler: (session: {
			activeUserId: string;
			rsid: string;
			languageId: string;
		}) => void,
	): () => void {
		return this.session.onChange(handler);
	}
}
