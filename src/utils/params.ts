/**
 * Serialize a key-value record into URL-encoded `params[key]=value` pairs
 * using bracket notation. Supports nested objects and arrays.
 *
 * Examples:
 *   { id: "1" }                    → "params[id]=1"
 *   { ids: ["a","b"] }             → "params[ids][0]=a&params[ids][1]=b"
 *   { att: { childId: "5" } }      → "params[att][childId]=5"
 */
export function serializeParams(params: Record<string, unknown>): string {
	const parts: string[] = [];
	appendEntries(parts, "params", params);
	return parts.join("&");
}

function appendEntries(parts: string[], prefix: string, value: unknown): void {
	if (value === null || value === undefined) {
		return;
	}

	if (Array.isArray(value)) {
		for (let i = 0; i < value.length; i++) {
			appendEntries(parts, `${prefix}[${i}]`, value[i]);
		}
		return;
	}

	if (typeof value === "object") {
		for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
			appendEntries(parts, `${prefix}[${key}]`, v);
		}
		return;
	}

	parts.push(
		`${encodeURIComponent(prefix)}=${encodeURIComponent(String(value))}`,
	);
}

/**
 * Build a complete request body string from a function name and parameters.
 */
export function buildBody(
	functionName: string,
	params: Record<string, unknown>,
): string {
	const fnPart = `functionName=${encodeURIComponent(functionName)}`;
	const paramsPart = serializeParams(params);
	return paramsPart ? `${fnPart}&${paramsPart}` : fnPart;
}
