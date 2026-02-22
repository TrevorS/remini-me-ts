import { describe, expect, it } from "vitest";
import {
	AuthError,
	errorFromCode,
	HttpError,
	ReminiError,
	SessionExpiredError,
	TimeoutError,
} from "../../src/errors.js";

describe("error classes", () => {
	it("ReminiError has correct name and code", () => {
		const err = new ReminiError("oops", 42);
		expect(err.name).toBe("ReminiError");
		expect(err.message).toBe("oops");
		expect(err.code).toBe(42);
		expect(err).toBeInstanceOf(Error);
	});

	it("AuthError extends ReminiError", () => {
		const err = new AuthError("bad login", 10);
		expect(err.name).toBe("AuthError");
		expect(err).toBeInstanceOf(ReminiError);
	});

	it("SessionExpiredError extends ReminiError", () => {
		const err = new SessionExpiredError("expired", 99);
		expect(err.name).toBe("SessionExpiredError");
		expect(err).toBeInstanceOf(ReminiError);
	});

	it("TimeoutError extends ReminiError", () => {
		const err = new TimeoutError("timed out");
		expect(err.name).toBe("TimeoutError");
		expect(err).toBeInstanceOf(ReminiError);
	});

	it("HttpError has status", () => {
		const err = new HttpError("not found", 404);
		expect(err.name).toBe("HttpError");
		expect(err.status).toBe(404);
		expect(err).toBeInstanceOf(ReminiError);
	});
});

describe("errorFromCode", () => {
	it("returns AuthError for code 10", () => {
		const err = errorFromCode(10, "Email not found");
		expect(err).toBeInstanceOf(AuthError);
		expect(err.code).toBe(10);
	});

	it("returns AuthError for code 11", () => {
		const err = errorFromCode(11, "Password incorrect");
		expect(err).toBeInstanceOf(AuthError);
	});

	it("returns SessionExpiredError for code 98", () => {
		const err = errorFromCode(98, "Max session");
		expect(err).toBeInstanceOf(SessionExpiredError);
	});

	it("returns SessionExpiredError for code 99", () => {
		const err = errorFromCode(99, "Session timeout");
		expect(err).toBeInstanceOf(SessionExpiredError);
	});

	it("returns generic ReminiError for unknown codes", () => {
		const err = errorFromCode(500, "Unknown");
		expect(err).toBeInstanceOf(ReminiError);
		expect(err).not.toBeInstanceOf(AuthError);
		expect(err).not.toBeInstanceOf(SessionExpiredError);
	});
});
