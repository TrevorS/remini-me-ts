import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import {
	AuthError,
	HttpError,
	SessionExpiredError,
	TimeoutError,
	UntestedMethodError,
} from "../../src/errors.js";
import { Session } from "../../src/session.js";
import { Transport } from "../../src/transport.js";

function mockFetch(body: unknown, status = 200): Mock {
	return vi.fn().mockResolvedValue({
		ok: status >= 200 && status < 300,
		status,
		statusText: status === 200 ? "OK" : "Error",
		json: () => Promise.resolve(body),
	});
}

describe("Transport", () => {
	let session: Session;

	beforeEach(() => {
		session = new Session();
	});

	it("sends POST to the correct endpoint", async () => {
		const fetch = mockFetch({ success: true, details: { ok: true } });
		const transport = new Transport(session, {
			fetch,
			baseUrl: "https://test.com",
		});

		await transport.request("getAdultProfile", { id: "123" });

		expect(fetch).toHaveBeenCalledOnce();
		const [url, init] = fetch.mock.calls[0] as [string, RequestInit];
		expect(url).toBe("https://test.com/indexWebWebWeb.php");
		expect(init.method).toBe("POST");
		expect(init.headers).toMatchObject({
			"Content-Type": "application/x-www-form-urlencoded",
		});
	});

	it("includes functionName and params in body", async () => {
		const fetch = mockFetch({ success: true, details: {} });
		const transport = new Transport(session, { fetch });

		await transport.request("getAdultProfile", { id: "42" });

		const body = (fetch.mock.calls[0] as [string, RequestInit])[1]
			.body as string;
		expect(body).toContain("functionName=getAdultProfile");
		expect(decodeURIComponent(body)).toContain("params[id]=42");
	});

	it("injects session params when authenticated", async () => {
		session.set({ activeUserId: "u1", rsid: "r1", languageId: "en" });
		const fetch = mockFetch({ success: true, details: {} });
		const transport = new Transport(session, { fetch });

		await transport.request("checkForSession");

		const body = decodeURIComponent(
			(fetch.mock.calls[0] as [string, RequestInit])[1].body as string,
		);
		expect(body).toContain("params[activeUserId]=u1");
		expect(body).toContain("params[rsid]=r1");
		expect(body).toContain("params[languageId]=en");
	});

	it("does not inject session params when unauthenticated", async () => {
		const fetch = mockFetch({ success: true, details: {} });
		const transport = new Transport(session, { fetch });

		await transport.request("loginWithEmail", { email: "a@b.com" });

		const body = decodeURIComponent(
			(fetch.mock.calls[0] as [string, RequestInit])[1].body as string,
		);
		expect(body).not.toContain("activeUserId");
		expect(body).not.toContain("rsid");
	});

	it("returns details on success", async () => {
		const fetch = mockFetch({
			success: true,
			details: { name: "Test" },
		});
		const transport = new Transport(session, { fetch });

		const result = await transport.request<{ name: string }>("test");
		expect(result).toEqual({ name: "Test" });
	});

	it("throws AuthError on error code 10", async () => {
		const fetch = mockFetch({
			success: false,
			params: { errorCode: 10, errorMessage: "Email not found" },
		});
		const transport = new Transport(session, { fetch });

		await expect(transport.request("loginWithEmail")).rejects.toThrow(
			AuthError,
		);
	});

	it("throws AuthError on error code 11", async () => {
		const fetch = mockFetch({
			success: false,
			params: { errorCode: 11, errorMessage: "Password incorrect" },
		});
		const transport = new Transport(session, { fetch });

		await expect(transport.request("loginWithEmail")).rejects.toThrow(
			AuthError,
		);
	});

	it("throws SessionExpiredError on error code 99", async () => {
		const fetch = mockFetch({
			success: false,
			params: { errorCode: 99, errorMessage: "Session timeout" },
		});
		const transport = new Transport(session, { fetch });

		await expect(transport.request("getAdultProfile")).rejects.toThrow(
			SessionExpiredError,
		);
	});

	it("throws HttpError on non-2xx response", async () => {
		const fetch = mockFetch(null, 500);
		const transport = new Transport(session, { fetch });

		await expect(transport.request("test")).rejects.toThrow(HttpError);
	});

	describe("guard", () => {
		it("throws UntestedMethodError in strict mode (default)", () => {
			const transport = new Transport(session, {
				fetch: mockFetch({ success: true, details: {} }),
			});

			expect(() => transport.guard("myMethod", "untested")).toThrow(
				UntestedMethodError,
			);
			expect(() => transport.guard("myMethod", "untested")).toThrow(
				/myMethod is untested/,
			);
		});

		it("throws UntestedMethodError for broken methods", () => {
			const transport = new Transport(session, {
				fetch: mockFetch({ success: true, details: {} }),
			});

			expect(() => transport.guard("myMethod", "broken")).toThrow(
				UntestedMethodError,
			);
			expect(() => transport.guard("myMethod", "broken")).toThrow(
				/myMethod is broken/,
			);
		});

		it("includes hint about strict: false in error message", () => {
			const transport = new Transport(session, {
				fetch: mockFetch({ success: true, details: {} }),
			});

			expect(() => transport.guard("myMethod", "untested")).toThrow(
				/strict: false/,
			);
		});

		it("does not throw when strict is false", () => {
			const transport = new Transport(session, {
				fetch: mockFetch({ success: true, details: {} }),
				strict: false,
			});

			expect(() => transport.guard("myMethod", "untested")).not.toThrow();
			expect(() => transport.guard("myMethod", "broken")).not.toThrow();
		});
	});

	it("throws TimeoutError when request is aborted", async () => {
		const fetch = vi.fn().mockImplementation((_url, init) => {
			return new Promise((_resolve, reject) => {
				(init as RequestInit).signal?.addEventListener("abort", () => {
					reject(new DOMException("Aborted", "AbortError"));
				});
			});
		});
		const transport = new Transport(session, { fetch, timeout: 10 });

		await expect(transport.request("test")).rejects.toThrow(TimeoutError);
	});
});
