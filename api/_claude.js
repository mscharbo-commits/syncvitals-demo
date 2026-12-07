// Shared Anthropic caller for the serverless functions (files starting with "_" are not deployed as endpoints).
// Tries current models in order so a retired or mistyped model ID can't silently break AI features.
const MODELS = [process.env.ANTHROPIC_MODEL, 'claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-sonnet-4-5'].filter(Boolean);
let goodModel = null;

async function callAnthropic(payload) {
  const apiKey = String(process.env.ANTHROPIC_API_KEY || '').trim();
  if (!apiKey) return { ok: false, status: 500, data: { error: { message: 'ANTHROPIC_API_KEY is not configured on this deployment.' } } };
  let last = null;
  for (const model of goodModel ? [goodModel] : MODELS) {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ ...payload, model }),
    });
    const data = await upstream.json().catch(() => ({}));
    if (upstream.ok) { goodModel = model; return { ok: true, status: 200, data }; }
    last = { ok: false, status: upstream.status, data };
    const msg = JSON.stringify(data);
    if ((upstream.status === 404 || upstream.status === 400) && /model/i.test(msg)) { console.warn('Model not available, trying next:', model); continue; }
    break; // auth, rate limit or other errors: don't keep retrying
  }
  console.error('Anthropic API error', last && last.status, JSON.stringify(last && last.data));
  return last;
}

module.exports = { callAnthropic };
