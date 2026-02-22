export const EntityType = {
	Adult: "Adult",
	Frame: "Frame",
	Child: "Child",
} as const;
export type EntityType = (typeof EntityType)[keyof typeof EntityType];

export const GenderType = {
	Boy: "boy",
	Girl: "girl",
} as const;
export type GenderType = (typeof GenderType)[keyof typeof GenderType];

export const AdultChildRelationship = {
	Parent: "PARENT",
	Follower: "FOLLOWER",
	Frame: "FRAME",
} as const;
export type AdultChildRelationship =
	(typeof AdultChildRelationship)[keyof typeof AdultChildRelationship];

export const InvitationType = {
	Follower: "FOLLOWER",
	Partner: "PARTNER",
	ToFrame: "TOFRAME",
	FromFrame: "FROMFRAME",
	FrameTeacher: "FRAMETEACHER",
} as const;
export type InvitationType =
	(typeof InvitationType)[keyof typeof InvitationType];

export const PostType = {
	Adult: "ADULT",
	Frame: "FRAME",
} as const;
export type PostType = (typeof PostType)[keyof typeof PostType];

export const TagType = {
	System: "SYSTEM",
	User: "USER",
	Milestone: "MILESTONE",
	Height: "HEIGHT",
	Weight: "WEIGHT",
} as const;
export type TagType = (typeof TagType)[keyof typeof TagType];

export const UploadingStatus = {
	Uploaded: "UPLOADED",
	Error: "ERROR",
	Uploading: "UPLOADING",
	Canceled: "CANCELED",
} as const;
export type UploadingStatus =
	(typeof UploadingStatus)[keyof typeof UploadingStatus];

export const Privacy = {
	Private: "PRIVATE",
	Public: "PUBLIC",
} as const;
export type Privacy = (typeof Privacy)[keyof typeof Privacy];

export const AttendanceStatus = {
	CheckIn: 1,
	CheckOut: 2,
	Vacation: 3,
	Trip: 4,
	Sick: 5,
	Holiday: 6,
	Unscheduled: 7,
	Other1: 8,
	Other2: 9,
	Excused: 10,
	Unexcused: 11,
} as const;
export type AttendanceStatus =
	(typeof AttendanceStatus)[keyof typeof AttendanceStatus];

/** Notification type identifiers as used by the API. */
export const NotificationType = {
	NewPost: 1,
	PostComment: 2,
	PostHeart: 3,
	InvitationReceived: 4,
	InvitationAccepted: 5,
	InvitationDeclined: 6,
	Chat: 7,
	NewChild: 8,
	ChildRemoved: 9,
	TeacherAdded: 10,
	TeacherRemoved: 11,
	FrameCreated: 12,
	AttendanceCheckIn: 13,
	AttendanceCheckOut: 14,
	DailySheet: 15,
	Announcement: 16,
} as const;
export type NotificationType =
	(typeof NotificationType)[keyof typeof NotificationType];
