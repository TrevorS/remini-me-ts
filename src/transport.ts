import {
	errorFromCode,
	HttpError,
	TimeoutError,
	UntestedMethodError,
} from "./errors.js";
import type { Session } from "./session.js";
import type { RawApiResponse } from "./types/common.js";
import { buildBody } from "./utils/params.js";

const DEFAULT_BASE_URL = "https://www.remini.me";
const DEFAULT_TIMEOUT = 45_000;
const ENDPOINT = "/indexWebWebWeb.php";
const USER_AGENT =
	"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36";

export interface TransportConfig {
	baseUrl?: string;
	fetch?: typeof globalThis.fetch;
	timeout?: number;
	strict?: boolean;
}

export class Transport {
	private readonly baseUrl: string;
	private readonly fetchFn: typeof globalThis.fetch;
	private readonly timeout: number;
	private readonly strict: boolean;

	constructor(
		private readonly session: Session,
		config: TransportConfig = {},
	) {
		this.baseUrl = config.baseUrl ?? DEFAULT_BASE_URL;
		this.fetchFn = config.fetch ?? globalThis.fetch;
		this.timeout = config.timeout ?? DEFAULT_TIMEOUT;
		this.strict = config.strict ?? true;
	}

	/** Throw if the method is untested/broken and strict mode is enabled. */
	guard(method: string, status: "untested" | "broken"): void {
		if (this.strict) {
			throw new UntestedMethodError(method, status);
		}
	}

	/**
	 * Execute an API call. Injects session params automatically.
	 * Returns the `details` field from a successful response.
	 */
	async request<T = unknown>(
		functionName: string,
		params: object = {},
	): Promise<T> {
		const data = await this.requestFull<T>(functionName, params);
		return data.details as T;
	}

	/**
	 * Execute an API call and return the full parsed response body.
	 * Useful for endpoints (like login) that return data outside `details`.
	 */
	async requestFull<T = unknown>(
		functionName: string,
		params: object = {},
	): Promise<RawApiResponse<T>> {
		const merged: Record<string, unknown> = {
			...(params as Record<string, unknown>),
		};

		const state = this.session.state;
		if (state) {
			merged.activeUserId = state.activeUserId;
			merged.rsid = state.rsid;
			merged.languageId = state.languageId;
		}

		const body = buildBody(functionName, merged);
		const url = `${this.baseUrl}${ENDPOINT}`;

		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), this.timeout);

		let response: Response;
		try {
			response = await this.fetchFn(url, {
				method: "POST",
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
					"User-Agent": USER_AGENT,
				},
				body,
				signal: controller.signal,
			});
		} catch (err) {
			if (err instanceof DOMException && err.name === "AbortError") {
				throw new TimeoutError(
					`Request to ${functionName} timed out after ${this.timeout}ms`,
				);
			}
			throw err;
		} finally {
			clearTimeout(timer);
		}

		if (!response.ok) {
			throw new HttpError(
				`HTTP ${response.status}: ${response.statusText}`,
				response.status,
			);
		}

		const data = (await response.json()) as RawApiResponse<T>;

		if (!data.success) {
			const code = data.errorCode ?? data.params?.errorCode;
			const message =
				data.msg ?? data.params?.errorMessage ?? `API error on ${functionName}`;
			throw errorFromCode(code ?? 0, message);
		}

		return data;
	}
}
