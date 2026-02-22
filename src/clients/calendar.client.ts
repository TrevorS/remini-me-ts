import type { Transport } from "../transport.js";
import type {
	AddEventParams,
	CalendarEvent,
	EditEventParams,
} from "../types/calendar.js";

export class CalendarClient {
	constructor(private readonly transport: Transport) {}

	/** Get calendar events. */
	async getEvents(frameId?: string): Promise<CalendarEvent[]> {
		const data = await this.transport.requestFull("getEvents", {
			frameId,
		});
		return (data.events ?? []) as CalendarEvent[];
	}

	/** Add a new calendar event. */
	async addEvent(params: AddEventParams): Promise<CalendarEvent> {
		this.transport.guard("addEvent", "untested");
		return this.transport.request<CalendarEvent>("addNewEvent", params);
	}

	/** Edit an existing calendar event. */
	async editEvent(params: EditEventParams): Promise<void> {
		this.transport.guard("editEvent", "untested");
		await this.transport.request("editEvent", params);
	}

	/** Remove a calendar event. */
	async removeEvent(eventId: string): Promise<void> {
		this.transport.guard("removeEvent", "untested");
		await this.transport.request("removeEvent", { eventId });
	}
}
