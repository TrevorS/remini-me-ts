import { vi } from "vitest";
import type { Transport } from "../../src/transport.js";

export type MockTransport = {
	request: ReturnType<typeof vi.fn>;
	requestFull: ReturnType<typeof vi.fn>;
	guard: ReturnType<typeof vi.fn>;
};

export function createMockTransport(): MockTransport {
	return {
		request: vi.fn().mockResolvedValue({}),
		requestFull: vi.fn().mockResolvedValue({ success: true }),
		guard: vi.fn(),
	};
}

/**
 * Cast a MockTransport to the Transport type for use in sub-client constructors.
 */
export function asTransport(mock: MockTransport): Transport {
	return mock as unknown as Transport;
}
