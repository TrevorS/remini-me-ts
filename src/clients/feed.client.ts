import type { Transport } from "../transport.js";
import type { EditPostParams, FeedFilter, Post } from "../types/post.js";
import type { AddTagParams, DeleteAlbumParams, Tag } from "../types/tag.js";

export class FeedClient {
	constructor(private readonly transport: Transport) {}

	/** Fetch the news feed with optional filters. */
	async getFeed(filter: FeedFilter): Promise<Post[]> {
		const data = await this.transport.requestFull("showNewsFeed", {
			getDraft: 1,
			newComments: true,
			pageNum: 1,
			numberOfPosts: 20,
			...filter,
		});
		return ((data as Record<string, unknown>).newsFeed ??
			[]) as unknown as Post[];
	}

	/** Edit an existing post. */
	async editPost(params: EditPostParams): Promise<void> {
		this.transport.guard("editPost", "untested");
		await this.transport.request("editPost", params);
	}

	/** Delete a post. */
	async deletePost(
		postId: string,
		adultId: string,
		deleteGroup?: boolean,
	): Promise<void> {
		this.transport.guard("deletePost", "untested");
		await this.transport.request("deletePost", {
			postId,
			adultId,
			deleteGroup,
		});
	}

	/** Get entities (adults or frames) for tagging/mentioning. */
	async getEntities(type: "adult" | "frame", id: string): Promise<unknown[]> {
		this.transport.guard("getEntities", "untested");
		return this.transport.request<unknown[]>("getEntities", { type, id });
	}

	/** Get tags for given entities. */
	async getTags(
		entities: string[],
		userType: "adult" | "frame",
	): Promise<Tag[]> {
		return this.transport.request<Tag[]>("getTagsOfEntities", {
			entities,
			userType,
		});
	}

	/** Add tags to entities. */
	async addTagToEntities(params: AddTagParams): Promise<void> {
		this.transport.guard("addTagToEntities", "untested");
		await this.transport.request("addTags", params);
	}

	/** Delete an album from entities. */
	async deleteAlbumFromEntities(params: DeleteAlbumParams): Promise<void> {
		this.transport.guard("deleteAlbumFromEntities", "untested");
		await this.transport.request("removeAlbum", params);
	}
}
