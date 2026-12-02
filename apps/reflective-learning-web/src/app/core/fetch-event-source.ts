import type { EventSourceLike } from '@mono-magic/data-access-ts-reflective-api';

/**
 * Splits an SSE byte stream into the `data` payload of each event.
 * Comment lines (`: keep-alive`) and other fields are ignored; multi-line
 * `data:` fields are joined with `\n` as the SSE spec requires.
 */
export class SseParser {
  private buffer = '';

  /** Feeds a decoded chunk and returns the payloads of the events it completed. */
  push(chunk: string): string[] {
    this.buffer += chunk.replace(/\r\n?/g, '\n');
    const events: string[] = [];
    let boundary = this.buffer.indexOf('\n\n');
    while (boundary >= 0) {
      const block = this.buffer.slice(0, boundary);
      this.buffer = this.buffer.slice(boundary + 2);
      const data = block
        .split('\n')
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).replace(/^ /, ''));
      if (data.length > 0) {
        events.push(data.join('\n'));
      }
      boundary = this.buffer.indexOf('\n\n');
    }
    return events;
  }
}

/**
 * `EventSourceFactory` built on `fetch`, so the API's SSE endpoint can receive
 * the `Authorization` header that the browser `EventSource` cannot send.
 */
export function fetchEventSource(
  url: string,
  headers: Readonly<Record<string, string>> = {},
  fetchFn: typeof fetch = (input, init) => fetch(input, init),
): EventSourceLike {
  const controller = new AbortController();
  const source: EventSourceLike = {
    onmessage: null,
    onerror: null,
    close: () => controller.abort(),
  };

  void (async () => {
    try {
      const response = await fetchFn(url, {
        headers: { ...headers, Accept: 'text/event-stream' },
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        throw new Error(`SSE request failed with status ${response.status}`);
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      const parser = new SseParser();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          return;
        }
        for (const data of parser.push(value)) {
          source.onmessage?.({ data });
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        source.onerror?.(error);
      }
    }
  })();

  return source;
}
