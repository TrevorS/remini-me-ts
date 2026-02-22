import type { Session } from "../session.js";
import type { Transport } from "../transport.js";
import type {
	ChangePasswordParams,
	LoginParams,
	LoginResponse,
	LoginUser,
	SignupParams,
} from "../types/auth.js";

export class AuthClient {
	constructor(
		private readonly transport: Transport,
		private readonly session: Session,
	) {}

	/**
	 * Authenticate with email and password. Sets session state on success.
	 *
	 * The API function name is `"login"` (not `"loginWithEmail"`).
	 * The `token` param is required and mirrors the password value.
	 * Response returns user data at the top level, not inside `details`.
	 */
	async login(params: LoginParams): Promise<LoginResponse> {
		const body = await this.transport.requestFull("login", {
			...params,
			token: params.password,
		});
		const user = body.user as LoginUser;
		this.session.set({
			activeUserId: String(user.id),
			rsid: user.rsId,
			languageId: String(user.language ?? 1),
		});
		return body as unknown as LoginResponse;
	}

	/** Create a new account. Sets session state on success. */
	async signup(params: SignupParams): Promise<LoginResponse> {
		this.transport.guard("signup", "untested");
		const body = await this.transport.requestFull("signUp", params);
		const user = body.user as LoginUser;
		this.session.set({
			activeUserId: String(user.id),
			rsid: user.rsId,
			languageId: String(user.language ?? 1),
		});
		return body as unknown as LoginResponse;
	}

	/** Send a password reset email. */
	async resetPassword(params: { email: string }): Promise<void> {
		this.transport.guard("resetPassword", "untested");
		await this.transport.request("emailResetPassword", params);
	}

	/** Change the user's password (requires current password). */
	async changePassword(params: ChangePasswordParams): Promise<void> {
		this.transport.guard("changePassword", "untested");
		await this.transport.request("executeResetPasswordFromApplication", params);
	}

	/** Validate the current session. */
	async checkSession(): Promise<void> {
		this.transport.guard("checkSession", "untested");
		await this.transport.request("checkForSession");
	}

	/** Clear local session state. */
	logout(): void {
		this.session.clear();
	}
}
