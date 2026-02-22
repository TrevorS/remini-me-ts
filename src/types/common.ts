/** Raw API response envelope before success/failure branching. */
export interface RawApiResponse<T = unknown> {
	success: boolean;
	details?: T;
	/** Top-level error code (observed in real API responses). */
	errorCode?: number;
	/** Top-level error message (observed as `msg` in real API responses). */
	msg?: string;
	/** Nested error fields (alternative location in some responses). */
	params?: {
		errorCode?: number;
		errorMessage?: string;
	};
	/** Allow extra top-level fields (e.g. `user` in login response). */
	[key: string]: unknown;
}

/** Successful API response with typed details. */
export interface ApiResponse<T = unknown> {
	success: true;
	details: T;
}

/** Configuration for the SDK client. */
export interface ReminiConfig {
	/** Base URL for the API. Defaults to "https://www.remini.me" */
	baseUrl?: string;
	/** Custom fetch implementation. Defaults to globalThis.fetch */
	fetch?: typeof globalThis.fetch;
	/** Request timeout in milliseconds. Defaults to 45000 */
	timeout?: number;
	/** Language code for API requests. Defaults to "en" */
	languageId?: string;
	/** When true (default), untested/broken methods throw UntestedMethodError. */
	strict?: boolean;
}

/** Parameters automatically injected into every API request. */
export interface SessionParams {
	activeUserId: string;
	rsid: string;
	languageId: string;
}
