import type { Privacy } from "./enums.js";

export interface Post {
	id: string;
	postedTime: string;
	eventDate: string;
	text: string;
	type: string;
	creatorAdult: string;
	privacy: Privacy;
	uploadingStatus?: string;
	assessmentId?: string;
	digitalContentCollection?: DigitalContent[];
	heartCollection?: Heart[];
	commentCollection?: Comment[];
	taggedEntitiesCollection?: unknown[];
	tagCollection?: unknown[];
}

export interface DigitalContent {
	url: string;
	base64?: string;
	type: string;
	mediaContentType?: string;
	fileSize?: number;
	fileName?: string;
}

export interface Comment {
	id: string;
	commentCreator: string;
	commentContent: string;
	time: string;
}

export interface Heart {
	id: string;
	post: string;
	heartCreator: string;
	status: string;
}

export interface FeedFilter {
	userId: string;
	/** 0 = adult, 1 = frame */
	userType: number;
	entityIdCollection?: string[];
	tagIdCollection?: string[];
	pageNum?: number;
	numberOfPosts?: number;
	filter?: string;
	postsearch?: string;
	datesearchfrom?: string;
	datesearchto?: string;
	getDraft?: number;
	newComments?: boolean;
	withoutFrames?: boolean;
	withoutFamily?: boolean;
	isGalery?: boolean;
}

export interface EditPostParams {
	postId: string;
	creatorAdultId: string;
	eventDate?: string;
	/** Base64-encoded text content */
	text?: string;
	entities?: string[];
	addTaggedEntities?: string[];
	removeTaggedEntities?: string[];
	tags?: string[];
	privacy?: Privacy;
	dailySheetCollection?: unknown[];
	assessmentId?: string;
}
