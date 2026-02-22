import "dotenv/config";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { defineCommand, runMain } from "citty";
import {
	AttendanceClient,
	AuthClient,
	CalendarClient,
	ChildrenClient,
	ClassroomsClient,
	FeedClient,
	MessagesClient,
	NotificationsClient,
	ProfilesClient,
} from "./clients/index.js";
import type { SessionState } from "./session.js";
import { Session } from "./session.js";
import { Transport } from "./transport.js";

// ---------------------------------------------------------------------------
// Session persistence
// ---------------------------------------------------------------------------

const SESSION_DIR = join(homedir(), ".remini");
const SESSION_FILE = join(SESSION_DIR, "session.json");

function loadSession(): SessionState | null {
	try {
		if (!existsSync(SESSION_FILE)) return null;
		const raw = readFileSync(SESSION_FILE, "utf-8");
		const parsed = JSON.parse(raw) as Record<string, unknown>;
		if (
			typeof parsed.activeUserId === "string" &&
			typeof parsed.rsid === "string" &&
			typeof parsed.languageId === "string"
		) {
			return parsed as unknown as SessionState;
		}
		return null;
	} catch {
		return null;
	}
}

function saveSession(state: SessionState): void {
	mkdirSync(SESSION_DIR, { recursive: true });
	writeFileSync(SESSION_FILE, `${JSON.stringify(state, null, "\t")}\n`);
}

function clearSession(): void {
	try {
		if (existsSync(SESSION_FILE)) {
			writeFileSync(SESSION_FILE, "");
		}
	} catch {
		// ignore
	}
}

// ---------------------------------------------------------------------------
// Cookie-aware fetch wrapper (PHP session support)
// ---------------------------------------------------------------------------

const debug = !!process.env.REMINI_DEBUG;
const cookieJar = new Map<string, string>();

function cookieFetch(
	input: RequestInfo | URL,
	init?: RequestInit,
): Promise<Response> {
	const headers = new Headers(init?.headers);

	// Attach stored cookies
	if (cookieJar.size > 0) {
		const cookieStr = [...cookieJar.entries()]
			.map(([k, v]) => `${k}=${v}`)
			.join("; ");
		headers.set("Cookie", cookieStr);
	}

	const merged = { ...init, headers };
	const url = typeof input === "string" ? input : input.toString();

	if (debug) {
		const method = merged.method ?? "GET";
		process.stderr.write(`\n[debug] → ${method} ${url}\n`);
		if (merged.body) {
			process.stderr.write(
				`[debug] body: ${String(merged.body).slice(0, 500)}\n`,
			);
		}
	}

	return fetch(input, merged).then(async (res) => {
		// Store Set-Cookie headers
		const setCookies = res.headers.getSetCookie?.() ?? [];
		for (const sc of setCookies) {
			const nameVal = sc.split(";")[0];
			if (nameVal) {
				const eq = nameVal.indexOf("=");
				if (eq > 0) {
					cookieJar.set(
						nameVal.slice(0, eq).trim(),
						nameVal.slice(eq + 1).trim(),
					);
				}
			}
		}

		if (debug) {
			const clone = res.clone();
			const text = await clone.text();
			process.stderr.write(`[debug] ← ${res.status} ${res.statusText}\n`);
			if (setCookies.length > 0) {
				process.stderr.write(`[debug] cookies: ${setCookies.join("; ")}\n`);
			}
			process.stderr.write(`[debug] body: ${text.slice(0, 2000)}\n\n`);
		}

		return res;
	});
}

// ---------------------------------------------------------------------------
// Client factory
// ---------------------------------------------------------------------------

interface ClientBundle {
	auth: AuthClient;
	profiles: ProfilesClient;
	children: ChildrenClient;
	classrooms: ClassroomsClient;
	feed: FeedClient;
	messages: MessagesClient;
	attendance: AttendanceClient;
	calendar: CalendarClient;
	notifications: NotificationsClient;
}

function createClient(saved?: SessionState | null): ClientBundle {
	const session = new Session();
	if (saved) session.set(saved);
	const transport = new Transport(session, {
		fetch: cookieFetch,
		strict: false,
	});
	return {
		auth: new AuthClient(transport, session),
		profiles: new ProfilesClient(transport),
		children: new ChildrenClient(transport),
		classrooms: new ClassroomsClient(transport),
		feed: new FeedClient(transport),
		messages: new MessagesClient(transport),
		attendance: new AttendanceClient(transport),
		calendar: new CalendarClient(transport),
		notifications: new NotificationsClient(transport),
	};
}

function requireAuth(): ClientBundle {
	const saved = loadSession();
	if (!saved) {
		process.stderr.write(
			"Not logged in. Run: remini login --email <email> --password <pass>\n",
		);
		process.exit(1);
	}
	return createClient(saved);
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

function output(data: unknown): void {
	process.stdout.write(`${JSON.stringify(data, null, "\t")}\n`);
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

const loginCommand = defineCommand({
	meta: { name: "login", description: "Authenticate and save session" },
	args: {
		email: {
			type: "string",
			description: "Account email",
			default: process.env.REMINI_EMAIL,
		},
		password: {
			type: "string",
			description: "Account password",
			default: process.env.REMINI_PASSWORD,
		},
	},
	async run({ args }) {
		if (!args.email || !args.password) {
			process.stderr.write(
				"Missing --email or --password (or set REMINI_EMAIL / REMINI_PASSWORD in .env)\n",
			);
			process.exit(1);
		}
		const c = createClient();
		const result = await c.auth.login({
			email: args.email,
			password: args.password,
		});
		saveSession({
			activeUserId: String(result.user.id),
			rsid: result.user.rsId,
			languageId: String(result.user.language ?? 1),
		});
		output({ ok: true, userId: result.user.id });
	},
});

const logoutCommand = defineCommand({
	meta: { name: "logout", description: "Clear saved session" },
	run() {
		clearSession();
		output({ ok: true });
	},
});

const whoamiCommand = defineCommand({
	meta: { name: "whoami", description: "Show current session info" },
	run() {
		const saved = loadSession();
		if (!saved) {
			output({ authenticated: false });
		} else {
			output({ authenticated: true, ...saved });
		}
	},
});

// -- Profiles ---------------------------------------------------------------

const profilesCommand = defineCommand({
	meta: { name: "profiles", description: "Adult profile operations" },
	subCommands: {
		get: defineCommand({
			meta: { name: "get", description: "Get adult profile" },
			args: {
				id: { type: "positional", description: "Adult ID", required: true },
				date: { type: "string", description: "Date (YYYY-MM-DD)" },
			},
			async run({ args }) {
				const c = requireAuth();
				output(await c.profiles.getProfile(args.id, args.date));
			},
		}),
		details: defineCommand({
			meta: { name: "details", description: "Get adult details" },
			args: {
				userId: {
					type: "positional",
					description: "User ID",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				output(await c.profiles.getDetails(args.userId));
			},
		}),
		children: defineCommand({
			meta: {
				name: "children",
				description: "List children for active user",
			},
			async run() {
				const c = requireAuth();
				output(await c.profiles.getActiveUserChildren());
			},
		}),
		params: defineCommand({
			meta: { name: "params", description: "Get adult parameters" },
			async run() {
				const c = requireAuth();
				output(await c.profiles.getParameters());
			},
		}),
	},
});

// -- Children ---------------------------------------------------------------

const childrenCommand = defineCommand({
	meta: { name: "children", description: "Child operations" },
	subCommands: {
		get: defineCommand({
			meta: { name: "get", description: "Get child profile" },
			args: {
				childId: {
					type: "positional",
					description: "Child ID",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				output(await c.children.getProfile(args.childId));
			},
		}),
		info: defineCommand({
			meta: { name: "info", description: "Get extended child info" },
			args: {
				childId: {
					type: "positional",
					description: "Child ID",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				output(await c.children.getExtendedInfo(args.childId));
			},
		}),
		create: defineCommand({
			meta: { name: "create", description: "Create a new child" },
			args: {
				parent: { type: "string", description: "Parent ID", required: true },
				first: {
					type: "string",
					description: "First name",
					required: true,
				},
				last: { type: "string", description: "Last name", required: true },
				gender: {
					type: "string",
					description: "Gender (boy|girl)",
					required: true,
				},
				birthdate: {
					type: "string",
					description: "Birth date (YYYY-MM-DD)",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				output(
					await c.children.create({
						parentId: args.parent,
						fName: args.first,
						lName: args.last,
						gender: args.gender as "boy" | "girl",
						birthdate: args.birthdate,
					}),
				);
			},
		}),
		remove: defineCommand({
			meta: { name: "remove", description: "Remove a child" },
			args: {
				childId: {
					type: "positional",
					description: "Child ID",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				await c.children.remove(args.childId);
				output({ ok: true });
			},
		}),
	},
});

// -- Classrooms -------------------------------------------------------------

const classroomsCommand = defineCommand({
	meta: { name: "classrooms", description: "Classroom operations" },
	subCommands: {
		list: defineCommand({
			meta: { name: "list", description: "List all classrooms" },
			async run() {
				const c = requireAuth();
				output(await c.classrooms.getAll());
			},
		}),
		get: defineCommand({
			meta: { name: "get", description: "Get classroom profile" },
			args: {
				frameId: {
					type: "positional",
					description: "Frame ID",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				output(await c.classrooms.getProfile(args.frameId));
			},
		}),
		parents: defineCommand({
			meta: {
				name: "parents",
				description: "List parents in classroom",
			},
			args: {
				frameId: {
					type: "positional",
					description: "Frame ID",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				output(await c.classrooms.getAllParents(args.frameId));
			},
		}),
	},
});

// -- Feed -------------------------------------------------------------------

const feedCommand = defineCommand({
	meta: { name: "feed", description: "News feed operations" },
	subCommands: {
		list: defineCommand({
			meta: { name: "list", description: "List feed posts" },
			args: {
				user: { type: "string", description: "User ID" },
				type: {
					type: "string",
					description: "User type (0=adult, 1=frame)",
					default: "0",
				},
				page: { type: "string", description: "Page number" },
				count: { type: "string", description: "Posts per page" },
			},
			async run({ args }) {
				const saved = loadSession();
				if (!saved) {
					process.stderr.write("Not logged in.\n");
					process.exit(1);
				}
				const c = createClient(saved);
				output(
					await c.feed.getFeed({
						userId: args.user ?? saved.activeUserId,
						userType: Number(args.type),
						pageNum: args.page ? Number(args.page) : undefined,
						numberOfPosts: args.count ? Number(args.count) : undefined,
					}),
				);
			},
		}),
		tags: defineCommand({
			meta: { name: "tags", description: "Get tags for entities" },
			args: {
				entities: {
					type: "string",
					description: "Comma-separated entity IDs",
					required: true,
				},
				type: {
					type: "string",
					description: "Entity type (adult|frame)",
					default: "adult",
				},
			},
			async run({ args }) {
				const c = requireAuth();
				output(
					await c.feed.getTags(
						args.entities.split(","),
						args.type as "adult" | "frame",
					),
				);
			},
		}),
		delete: defineCommand({
			meta: { name: "delete", description: "Delete a post" },
			args: {
				postId: {
					type: "positional",
					description: "Post ID",
					required: true,
				},
				adult: {
					type: "string",
					description: "Adult ID",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				await c.feed.deletePost(args.postId, args.adult);
				output({ ok: true });
			},
		}),
	},
});

// -- Messages ---------------------------------------------------------------

const messagesCommand = defineCommand({
	meta: { name: "messages", description: "Messaging operations" },
	subCommands: {
		conversations: defineCommand({
			meta: { name: "conversations", description: "List conversations" },
			async run() {
				const c = requireAuth();
				output(await c.messages.getConversations());
			},
		}),
		list: defineCommand({
			meta: {
				name: "list",
				description: "List messages in conversation",
			},
			args: {
				conversationId: {
					type: "positional",
					description: "Conversation ID",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				output(await c.messages.getMessages(args.conversationId));
			},
		}),
		send: defineCommand({
			meta: { name: "send", description: "Send a message" },
			args: {
				conversationId: {
					type: "positional",
					description: "Conversation ID",
					required: true,
				},
				text: {
					type: "string",
					description: "Message content",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				await c.messages.send({
					conversationId: args.conversationId,
					content: args.text,
				});
				output({ ok: true });
			},
		}),
		poll: defineCommand({
			meta: {
				name: "poll",
				description: "Poll for new messages (Ctrl+C to stop)",
			},
			args: {
				interval: {
					type: "string",
					description: "Poll interval in ms",
					default: "10000",
				},
			},
			async run({ args }) {
				const c = requireAuth();
				const intervalMs = Number(args.interval);
				const ac = new AbortController();
				process.on("SIGINT", () => ac.abort());
				process.on("SIGTERM", () => ac.abort());
				try {
					for await (const msgs of c.messages.pollNewMessages(
						ac.signal,
						intervalMs,
					)) {
						if (msgs.length > 0) output(msgs);
					}
				} catch (err) {
					if ((err as Error).name !== "AbortError") throw err;
				}
			},
		}),
	},
});

// -- Attendance -------------------------------------------------------------

const attendanceCommand = defineCommand({
	meta: { name: "attendance", description: "Attendance operations" },
	subCommands: {
		get: defineCommand({
			meta: { name: "get", description: "Get attendance records" },
			args: {
				frameId: {
					type: "positional",
					description: "Frame ID",
					required: true,
				},
				date: { type: "string", description: "Date (YYYY-MM-DD)" },
			},
			async run({ args }) {
				const c = requireAuth();
				output(await c.attendance.getAttendance(args.frameId, args.date));
			},
		}),
	},
});

// -- Calendar ---------------------------------------------------------------

const calendarCommand = defineCommand({
	meta: { name: "calendar", description: "Calendar operations" },
	subCommands: {
		events: defineCommand({
			meta: { name: "events", description: "List calendar events" },
			args: {
				frame: { type: "string", description: "Frame ID" },
			},
			async run({ args }) {
				const c = requireAuth();
				output(await c.calendar.getEvents(args.frame));
			},
		}),
		add: defineCommand({
			meta: { name: "add", description: "Add a calendar event" },
			args: {
				title: { type: "string", description: "Event title", required: true },
				start: {
					type: "string",
					description: "Start date",
					required: true,
				},
				end: { type: "string", description: "End date", required: true },
				frame: { type: "string", description: "Frame ID" },
			},
			async run({ args }) {
				const c = requireAuth();
				output(
					await c.calendar.addEvent({
						title: args.title,
						startDate: args.start,
						endDate: args.end,
						frameId: args.frame,
					}),
				);
			},
		}),
		remove: defineCommand({
			meta: { name: "remove", description: "Remove a calendar event" },
			args: {
				eventId: {
					type: "positional",
					description: "Event ID",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				await c.calendar.removeEvent(args.eventId);
				output({ ok: true });
			},
		}),
	},
});

// -- Notifications ----------------------------------------------------------

const notificationsCommand = defineCommand({
	meta: { name: "notifications", description: "Notification operations" },
	subCommands: {
		list: defineCommand({
			meta: { name: "list", description: "List notifications" },
			async run() {
				const saved = loadSession();
				if (!saved) {
					process.stderr.write("Not logged in.\n");
					process.exit(1);
				}
				const c = createClient(saved);
				output(await c.notifications.getNotifications(saved.activeUserId));
			},
		}),
		"mark-seen": defineCommand({
			meta: { name: "mark-seen", description: "Mark notifications as seen" },
			args: {
				user: { type: "string", description: "User ID", required: true },
				ids: {
					type: "string",
					description: "Comma-separated notification IDs",
					required: true,
				},
			},
			async run({ args }) {
				const c = requireAuth();
				const notificationIds = args.ids.split(",").map((s) => s.trim());
				await c.notifications.markSeen({
					usersNotified: args.user,
					notificationIds,
				});
				output({ ok: true });
			},
		}),
	},
});

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const main = defineCommand({
	meta: {
		name: "remini",
		version: "0.1.0",
		description: "CLI for the Remini.me SDK",
	},
	subCommands: {
		login: loginCommand,
		logout: logoutCommand,
		whoami: whoamiCommand,
		profiles: profilesCommand,
		children: childrenCommand,
		classrooms: classroomsCommand,
		feed: feedCommand,
		messages: messagesCommand,
		attendance: attendanceCommand,
		calendar: calendarCommand,
		notifications: notificationsCommand,
	},
});

runMain(main);
