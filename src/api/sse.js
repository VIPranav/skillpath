/**
 * Stream Server-Sent Events (SSE) over a POST/GET fetch response.
 */
export async function streamSSE(
  url,
  { method = 'POST', headers = {}, body, onToken, onEvent, onDone, onError, signal } = {}
) {
  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        ...headers,
      },
      body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
      signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(text || `Stream request failed (${response.status})`);
    }

    if (!response.body) {
      throw new Error('ReadableStream not supported in this browser.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(':')) continue;

        if (trimmed.startsWith('data:')) {
          const payload = trimmed.slice(5).trim();
          if (payload === '[DONE]') {
            onDone?.();
            return;
          }
          try {
            const parsed = JSON.parse(payload);
            onEvent?.(parsed);
            const token = parsed.token ?? parsed.delta ?? parsed.text ?? parsed.content ?? '';
            if (token) onToken?.(token, parsed);
            if (parsed.done) {
              onDone?.(parsed);
              return;
            }
          } catch {
            onToken?.(payload);
          }
        }
      }
    }

    onDone?.();
  } catch (err) {
    if (err?.name === 'AbortError') return;
    onError?.(err);
  }
}
