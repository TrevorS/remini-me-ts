import type { TagType } from "./enums.js";

export interface Tag {
	id: string;
	type: TagType;
	name: string;
	postCount?: number;
}

export interface AddTagParams {
	tagNames: string[];
	entities: string[];
}

export interface DeleteAlbumParams {
	entities: string[];
	tagId: string;
	type: "child" | "children" | "frame" | "frames";
}
