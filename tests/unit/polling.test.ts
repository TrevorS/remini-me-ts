import { describe, expect, it, vi } from "vitest";
import { poll } from "../../src/utils/polling.js";

describe("poll", () => {
	it("returns an async iterable", () => {
		const fn = vi.fn(async () => 1);
		const iterable = poll(fn, 1000);
		expect(iterable[Symbol.asyncIterator]).toBeDefined();
	});

	it("iterator.next() calls the polling function", async () => {
		const fn = vi.fn(async () => 42);
		const ac = new AbortController();
		const iter = poll(fn, 0, ac.signal)[Symbol.asyncIterator]();

		const result = await iter.next();
		expect(result.done).toBe(false);
		expect(result.value).toBe(42);
		expect(fn).toHaveBeenCalledOnce();

		ac.abort();
		const done = await iter.next();
		expect(done.done).toBe(true);
	});

	it("stops immediately when signal is pre-aborted", async () => {
		const fn = vi.fn(async () => "value");
		const ac = new AbortController();
		ac.abort();

		const iter = poll(fn, 1000, ac.signal)[Symbol.asyncIterator]();
		const result = await iter.next();
		expect(result.done).toBe(true);
		expect(fn).not.toHaveBeenCalled();
	});

	it("stops via iterator.return()", async () => {
		const fn = vi.fn(async () => 1);
		const iter = poll(fn, 0)[Symbol.asyncIterator]();

		const first = await iter.next();
		expect(first.done).toBe(false);
		expect(first.value).toBe(1);

		const returned = await iter.return?.();
		expect(returned.done).toBe(true);

		const after = await iter.next();
		expect(after.done).toBe(true);
	});
});
