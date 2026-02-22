import type { Transport } from "../transport.js";
import type {
	ActiveUserChildrenResponse,
	Adult,
	AdultProfile,
	UpdateAdultParams,
} from "../types/adult.js";

export class ProfilesClient {
	constructor(private readonly transport: Transport) {}

	/** Get the full profile for an adult, including children, frames, tags. */
	async getProfile(id: string, date?: string): Promise<AdultProfile> {
		const data = await this.transport.requestFull("showAdultProfile", {
			id,
			date,
		});
		return data as unknown as AdultProfile;
	}

	/** Get basic adult details. */
	async getDetails(userId: string): Promise<Adult> {
		return this.transport.request<Adult>("getAdultDetails", { userId });
	}

	/** Update adult profile fields. */
	async update(params: UpdateAdultParams): Promise<void> {
		this.transport.guard("update", "untested");
		await this.transport.request("editDetails", params);
	}

	/** Get all children associated with the active user. */
	async getActiveUserChildren(): Promise<ActiveUserChildrenResponse> {
		const data = await this.transport.requestFull("getAllChildrenForTeacher");
		return data as unknown as ActiveUserChildrenResponse;
	}

	/** Get adult-level settings/parameters. */
	async getParameters(): Promise<unknown> {
		return this.transport.request("getAdultParameters");
	}

	/** Mark the intro as seen. */
	async updateSeenIntro(
		idAdult: string,
		seenIntro: number,
		seenIntroAddPost?: number,
	): Promise<void> {
		this.transport.guard("updateSeenIntro", "untested");
		await this.transport.request("updateAdultParameter", {
			idAdult,
			seenIntro,
			seenIntroAddPost,
		});
	}
}
