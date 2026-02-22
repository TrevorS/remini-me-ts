import { describe, expect, it, vi } from "vitest";
import { Session } from "../../src/session.js";

describe("Session", () => {
	it("starts with no state", () => {
		const session = new Session();
		expect(session.state).toBeNull();
		expect(session.isAuthenticated).toBe(false);
	});

	it("stores state after set()", () => {
		const session = new Session();
		session.set({ activeUserId: "1", rsid: "abc", languageId: "en" });
		expect(session.state).toEqual({
			activeUserId: "1",
			rsid: "abc",
			languageId: "en",
		});
		expect(session.isAuthenticated).toBe(true);
	});

	it("clears state", () => {
		const session = new Session();
		session.set({ activeUserId: "1", rsid: "abc", languageId: "en" });
		session.clear();
		expect(session.state).toBeNull();
		expect(session.isAuthenticated).toBe(false);
	});

	it("updates language", () => {
		const session = new Session();
		session.set({ activeUserId: "1", rsid: "abc", languageId: "en" });
		session.setLanguage("es");
		expect(session.state?.languageId).toBe("es");
	});

	it("throws when setting language without session", () => {
		const session = new Session();
		expect(() => session.setLanguage("es")).toThrow(
			"Cannot set language: no active session",
		);
	});

	it("notifies listeners on set()", () => {
		const session = new Session();
		const handler = vi.fn();
		session.onChange(handler);

		session.set({ activeUserId: "1", rsid: "abc", languageId: "en" });
		expect(handler).toHaveBeenCalledOnce();
		expect(handler).toHaveBeenCalledWith({
			activeUserId: "1",
			rsid: "abc",
			languageId: "en",
		});
	});

	it("notifies listeners on setLanguage()", () => {
		const session = new Session();
		const handler = vi.fn();
		session.set({ activeUserId: "1", rsid: "abc", languageId: "en" });

		session.onChange(handler);
		session.setLanguage("fr");
		expect(handler).toHaveBeenCalledWith({
			activeUserId: "1",
			rsid: "abc",
			languageId: "fr",
		});
	});

	it("unsubscribes listeners", () => {
		const session = new Session();
		const handler = vi.fn();
		const unsub = session.onChange(handler);

		session.set({ activeUserId: "1", rsid: "abc", languageId: "en" });
		expect(handler).toHaveBeenCalledOnce();

		unsub();
		session.set({ activeUserId: "2", rsid: "def", languageId: "en" });
		expect(handler).toHaveBeenCalledOnce(); // not called again
	});

	it("does not mutate internal state through returned reference", () => {
		const session = new Session();
		session.set({ activeUserId: "1", rsid: "abc", languageId: "en" });
		const state = session.state;
		if (state) {
			(state as Record<string, unknown>).activeUserId = "hacked";
		}
		expect(session.state?.activeUserId).toBe("1");
	});
});
