export type SessionChangeHandler = (session: SessionState) => void;

export interface SessionState {
	activeUserId: string;
	rsid: string;
	languageId: string;
}

export class Session {
	private _state: SessionState | null = null;
	private _listeners: SessionChangeHandler[] = [];

	get state(): SessionState | null {
		return this._state ? { ...this._state } : null;
	}

	get isAuthenticated(): boolean {
		return this._state !== null;
	}

	/** Set session state (e.g. after login) and notify listeners. */
	set(state: SessionState): void {
		this._state = { ...state };
		this.notify();
	}

	/** Clear session state (e.g. on logout or session expiry). */
	clear(): void {
		this._state = null;
		this.notify();
	}

	/** Update the language without changing auth credentials. */
	setLanguage(languageId: string): void {
		if (!this._state) {
			throw new Error("Cannot set language: no active session");
		}
		this._state = { ...this._state, languageId };
		this.notify();
	}

	/** Register a callback fired whenever session state changes. Returns an unsubscribe function. */
	onChange(handler: SessionChangeHandler): () => void {
		this._listeners.push(handler);
		return () => {
			this._listeners = this._listeners.filter((h) => h !== handler);
		};
	}

	private notify(): void {
		if (this._state) {
			const snapshot = { ...this._state };
			for (const handler of this._listeners) {
				handler(snapshot);
			}
		}
	}
}
