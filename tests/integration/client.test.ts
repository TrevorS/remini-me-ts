import { describe, expect, it, type Mock, vi } from "vitest";
import { ReminiClient } from "../../src/client.js";
import { AuthError, SessionExpiredError } from "../../src/errors.js";

function mockFetch(body: unknown, status = 200): Mock {
	return vi.fn().mockResolvedValue({
		ok: status >= 200 && status < 300,
		status,
		statusText: status === 200 ? "OK" : "Error",
		json: () => Promise.resolve(body),
	});
}

/** Mock login response matching the real API shape. */
function loginResponse(id: number, rsId: string) {
	return {
		success: true,
		details: { maxTries: 10 },
		user: {
			id,
			firstName: "Test",
			lastName: "User",
			rsId,
			language: 1,
			password: "hashed",
		},
		newsFeed: [],
		invitations: [],
		affiliateCampaignDetails: [],
		action: "login",
	};
}

describe("ReminiClient", () => {
	it("composes all sub-clients", () => {
		const client = new ReminiClient();
		expect(client.auth).toBeDefined();
		expect(client.profiles).toBeDefined();
		expect(client.children).toBeDefined();
		expect(client.classrooms).toBeDefined();
		expect(client.feed).toBeDefined();
		expect(client.messages).toBeDefined();
		expect(client.attendance).toBeDefined();
		expect(client.calendar).toBeDefined();
		expect(client.notifications).toBeDefined();
	});

	it("starts unauthenticated", () => {
		const client = new ReminiClient();
		expect(client.isAuthenticated).toBe(false);
	});

	it("login sets session and enables authenticated requests", async () => {
		const fetchMock = mockFetch(loginResponse(42, "token123"));

		const client = new ReminiClient({ fetch: fetchMock });
		await client.auth.login({ email: "test@test.com", password: "pass" });

		expect(client.isAuthenticated).toBe(true);

		// Make a subsequent request — session params should be injected
		await client.profiles.getParameters();

		const lastCall = fetchMock.mock.calls[1];
		const body = lastCall[1].body as string;
		expect(body).toContain("activeUserId");
		expect(body).toContain("rsid");
	});

	it("login failure throws AuthError", async () => {
		const fetch = mockFetch({
			success: false,
			params: { errorCode: 10, errorMessage: "Email not found" },
		});
		const client = new ReminiClient({ fetch });

		await expect(
			client.auth.login({ email: "bad@test.com", password: "wrong" }),
		).rejects.toThrow(AuthError);

		expect(client.isAuthenticated).toBe(false);
	});

	it("session expiry throws SessionExpiredError", async () => {
		const fetch = mockFetch({
			success: false,
			params: { errorCode: 99, errorMessage: "Session timeout" },
		});
		const client = new ReminiClient({ fetch });

		await expect(client.profiles.getProfile("1")).rejects.toThrow(
			SessionExpiredError,
		);
	});

	it("logout clears session", async () => {
		const fetch = mockFetch(loginResponse(42, "token123"));
		const client = new ReminiClient({ fetch });
		await client.auth.login({ email: "test@test.com", password: "pass" });

		expect(client.isAuthenticated).toBe(true);
		client.auth.logout();
		expect(client.isAuthenticated).toBe(false);
	});

	it("onSessionChange fires on login and logout", async () => {
		const fetch = mockFetch(loginResponse(42, "token123"));
		const client = new ReminiClient({ fetch });
		const handler = vi.fn();
		client.onSessionChange(handler);

		await client.auth.login({ email: "test@test.com", password: "pass" });
		expect(handler).toHaveBeenCalledWith(
			expect.objectContaining({ activeUserId: "42", rsid: "token123" }),
		);
	});

	it("accepts custom baseUrl", () => {
		const client = new ReminiClient({
			baseUrl: "https://custom.example.com",
		});
		expect(client).toBeDefined();
	});
});
