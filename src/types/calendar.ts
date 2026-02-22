export interface CalendarEvent {
	id: string;
	title: string;
	description?: string;
	startDate: string;
	endDate: string;
	allDay?: boolean;
	frameId?: string;
}

export interface AddEventParams {
	title: string;
	description?: string;
	startDate: string;
	endDate: string;
	allDay?: boolean;
	frameId?: string;
}

export interface EditEventParams {
	id: string;
	title?: string;
	description?: string;
	startDate?: string;
	endDate?: string;
	allDay?: boolean;
}
