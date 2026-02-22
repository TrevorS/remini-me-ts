export class ReminiError extends Error {
	override name: string;
	constructor(
		message: string,
		public readonly code?: number,
	) {
		super(message);
		this.name = "ReminiError";
	}
}

/** Login failed: email not found (code 10) or wrong password (code 11). */
export class AuthError extends ReminiError {
	constructor(message: string, code?: number) {
		super(message, code);
		this.name = "AuthError";
	}
}

/** Session expired (code 98/99). The client must re-authenticate. */
export class SessionExpiredError extends ReminiError {
	constructor(message: string, code?: number) {
		super(message, code);
		this.name = "SessionExpiredError";
	}
}

/** The request timed out. */
export class TimeoutError extends ReminiError {
	constructor(message: string, code?: number) {
		super(message, code);
		this.name = "TimeoutError";
	}
}

/** Method has not been tested against the real API, or is known broken. */
export class UntestedMethodError extends ReminiError {
	constructor(method: string, reason: string) {
		super(`${method} is ${reason}. Pass { strict: false } to call anyway.`);
		this.name = "UntestedMethodError";
	}
}

/** Non-2xx HTTP status. */
export class HttpError extends ReminiError {
	constructor(
		message: string,
		public readonly status: number,
	) {
		super(message);
		this.name = "HttpError";
	}
}

/**
 * Map a raw error code to the appropriate error class.
 * Returns a generic `ReminiError` for unrecognised codes.
 */
export function errorFromCode(code: number, message: string): ReminiError {
	switch (code) {
		case 10:
		case 11:
			return new AuthError(message, code);
		case 98:
		case 99:
			return new SessionExpiredError(message, code);
		default:
			return new ReminiError(message, code);
	}
}
