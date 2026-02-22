import type { Transport } from "../transport.js";
import type { Frame, FrameProfile, SaveFrameParams } from "../types/frame.js";

export class ClassroomsClient {
	constructor(private readonly transport: Transport) {}

	/** Create a new frame (classroom). */
	async create(params: SaveFrameParams): Promise<Frame> {
		this.transport.guard("create", "untested");
		return this.transport.request<Frame>("insertKindergarten", params);
	}

	/** Edit an existing frame. */
	async edit(frameId: string, data: Record<string, unknown>): Promise<void> {
		this.transport.guard("edit", "untested");
		await this.transport.request("editDetails", { frameId, ...data });
	}

	/** Get the full profile for a frame. */
	async getProfile(frameId: string): Promise<FrameProfile> {
		this.transport.guard("getProfile", "untested");
		const data = await this.transport.requestFull("showFrameProfile", {
			frameId,
		});
		return data as unknown as FrameProfile;
	}

	/** Get all frames the current user has access to. */
	async getAll(): Promise<Frame[]> {
		return this.transport.request<Frame[]>("showAllFrames");
	}

	/** Get frame periods for a teacher. */
	async getTeacherFramePeriods(teacherId: string): Promise<unknown[]> {
		this.transport.guard("getTeacherFramePeriods", "untested");
		return this.transport.request<unknown[]>("showTeacherFramePeriods", {
			teacherId,
		});
	}

	/** Get frame profile from a child's perspective. */
	async getFrameProfileForChild(
		frameId: string,
		childId: string,
	): Promise<unknown> {
		this.transport.guard("getFrameProfileForChild", "untested");
		return this.transport.request("getFrameProfileForChild", {
			frameId,
			childId,
		});
	}

	/** Fetch all profiles (adults, children, frames). */
	async fetchAllProfiles(): Promise<unknown> {
		this.transport.guard("fetchAllProfiles", "untested");
		return this.transport.request("fetchAllProfiles");
	}

	/** Get tags associated with frames. */
	async getFramesTags(): Promise<unknown[]> {
		this.transport.guard("getFramesTags", "untested");
		return this.transport.request<unknown[]>("getFramesTags");
	}

	/** Get all parents in a frame. */
	async getAllParents(frameId: string): Promise<unknown[]> {
		this.transport.guard("getAllParents", "untested");
		return this.transport.request<unknown[]>("getFrameParents", {
			frameId,
		});
	}

	/** Open a new academic year for a frame. */
	async openNewFrameYear(frameId: string): Promise<void> {
		this.transport.guard("openNewFrameYear", "untested");
		await this.transport.request("openNewFrameYear", { frameId });
	}

	/** Remove a frame period. */
	async removeFramePeriod(framePeriodId: string): Promise<void> {
		this.transport.guard("removeFramePeriod", "untested");
		await this.transport.request("removeframePeriod", { framePeriodId });
	}
}
