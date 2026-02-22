export interface LoginParams {
	email: string;
	password: string;
	invitationId?: string;
	country?: string;
}

/** The `user` object returned at the top level of a login response. */
export interface LoginUser {
	id: number;
	firstName: string;
	lastName: string;
	rsId: string;
	language: number;
	password: string;
	attendanceCodeParent?: string;
	isManager?: string;
	showAreas?: number;
	profileImage?: {
		pfId: string;
		url: string;
		type: string;
	};
}

/** Full login response (top-level fields, not inside `details`). */
export interface LoginResponse {
	user: LoginUser;
	newsFeed: unknown[];
	invitations: unknown[];
	affiliateCampaignDetails: unknown[];
	action: string;
}

export interface SignupParams {
	firstName: string;
	lastName: string;
	password: string;
	email: string;
	phoneNumber?: string;
	gender?: string;
	country?: string;
	language?: string;
	profileImage?: string;
	facebookId?: string;
	invitationId?: string;
}

export interface ResetPasswordParams {
	email: string;
}

export interface ChangePasswordParams {
	adultId: string;
	oldPassword: string;
	password1: string;
	password2: string;
}
