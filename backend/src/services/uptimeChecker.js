export async function checkUrl(url) {
  const startedAt = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const requestLatencyMs = Date.now() - startedAt;
    await res.body?.cancel();
    return { requestLatencyMs, errorRate: res.ok ? 0 : 100 };
  } catch (err) {
    console.error(`check failed for ${url}:`, err.message);
    return { requestLatencyMs: null, errorRate: 100 };
  }
}
