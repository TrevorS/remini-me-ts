/**
 * Create an AsyncIterable that polls a function at a fixed interval.
 * Callers can use `for await...of` for natural backpressure.
 * Breaking out of the loop stops polling.
 */
export function poll<T>(
	fn: () => Promise<T>,
	intervalMs: number,
	signal?: AbortSignal,
): AsyncIterable<T> {
	return {
		[Symbol.asyncIterator]() {
			let stopped = signal?.aborted ?? false;

			signal?.addEventListener("abort", () => {
				stopped = true;
			});

			return {
				async next(): Promise<IteratorResult<T>> {
					if (stopped) {
						return { done: true, value: undefined };
					}
					try {
						const value = await fn();
						if (stopped) {
							return { done: true, value: undefined };
						}
						await delay(intervalMs, signal);
						return { done: false, value };
					} catch (err) {
						if (stopped || signal?.aborted) {
							return { done: true, value: undefined };
						}
						throw err;
					}
				},
				return(): Promise<IteratorResult<T>> {
					stopped = true;
					return Promise.resolve({ done: true, value: undefined });
				},
			};
		},
	};
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
	return new Promise((resolve) => {
		if (signal?.aborted) {
			resolve();
			return;
		}
		const timer = setTimeout(onDone, ms);
		function onDone() {
			signal?.removeEventListener("abort", onDone);
			clearTimeout(timer);
			resolve();
		}
		signal?.addEventListener("abort", onDone);
	});
}
