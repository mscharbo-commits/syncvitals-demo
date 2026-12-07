// Server-side proxy for AI nutrition plan generation.
// Keeps the Anthropic API key out of the browser entirely — the client
// (syncvitals-rpm.html) posts a prompt here, this function attaches the
// key and forwards the request, and hands back Anthropic's raw response.
const { callAnthropic } = require('./_claude');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  const prompt = body && body.prompt;
  const maxTokens = (body && body.maxTokens) || 1500;

  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'Missing "prompt" in request body.' });
    return;
  }

  try {
    const r = await callAnthropic({ max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] });
    if (!r.ok) {
      res.status(r.status || 500).json({ error: (r.data && r.data.error && r.data.error.message) || 'Upstream API error' });
      return;
    }
    res.status(200).json(r.data);
  } catch (err) {
    console.error('nutrition-plan proxy error', err);
    res.status(500).json({ error: (err && err.message) || 'Server error contacting Anthropic API' });
  }
};
