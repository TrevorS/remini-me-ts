import { beforeEach, describe, expect, it } from "vitest";
import { AuthClient } from "../../src/clients/auth.client.js";
import { Session } from "../../src/session.js";
import {
	asTransport,
	createMockTransport,
	type MockTransport,
} from "../helpers/mock-transport.js";

describe("AuthClient", () => {
	let transport: MockTransport;
	let session: Session;
	let auth: AuthClient;

	beforeEach(() => {
		transport = createMockTransport();
		session = new Session();
		auth = new AuthClient(asTransport(transport), session);
	});

	it("calls login with token param and sets session from user response", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			user: {
				id: 42,
				firstName: "Test",
				lastName: "User",
				rsId: "session-token",
				language: 1,
				password: "hashed",
			},
			newsFeed: [],
			invitations: [],
			affiliateCampaignDetails: [],
			action: "login",
		});

		const result = await auth.login({
			email: "t@t.com",
			password: "secret",
		});

		expect(transport.requestFull).toHaveBeenCalledWith("login", {
			email: "t@t.com",
			password: "secret",
			token: "secret",
		});
		expect(result.user.id).toBe(42);
		expect(session.isAuthenticated).toBe(true);
		expect(session.state?.activeUserId).toBe("42");
		expect(session.state?.rsid).toBe("session-token");
		expect(session.state?.languageId).toBe("1");
	});

	it("calls signup and sets session from user response", async () => {
		transport.requestFull.mockResolvedValue({
			success: true,
			user: {
				id: 99,
				firstName: "New",
				lastName: "User",
				rsId: "new-token",
				language: 1,
				password: "hashed",
			},
		});

		await auth.signup({
			firstName: "New",
			lastName: "User",
			password: "pass",
			email: "new@test.com",
		});

		expect(transport.requestFull).toHaveBeenCalledWith(
			"signUp",
			expect.objectContaining({ email: "new@test.com" }),
		);
		expect(session.state?.activeUserId).toBe("99");
		expect(session.state?.rsid).toBe("new-token");
	});

	it("calls resetPassword", async () => {
		await auth.resetPassword({ email: "t@t.com" });
		expect(transport.request).toHaveBeenCalledWith("emailResetPassword", {
			email: "t@t.com",
		});
	});

	it("calls changePassword", async () => {
		await auth.changePassword({
			adultId: "1",
			oldPassword: "old",
			password1: "new",
			password2: "new",
		});
		expect(transport.request).toHaveBeenCalledWith(
			"executeResetPasswordFromApplication",
			expect.objectContaining({ adultId: "1" }),
		);
	});

	it("calls checkForSession", async () => {
		await auth.checkSession();
		expect(transport.request).toHaveBeenCalledWith("checkForSession");
	});

	it("clears session on logout", () => {
		session.set({ activeUserId: "1", rsid: "x", languageId: "en" });
		auth.logout();
		expect(session.isAuthenticated).toBe(false);
	});
});
