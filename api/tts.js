module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }
  const text = String((body && body.text) || '').trim().slice(0, 300);
  if (!text) return res.status(400).end();

  const apiKey = process.env.ELEVEN_KEY;
  const voiceId = process.env.VOICE_ID;
  if (!apiKey || !voiceId) return res.status(500).json({ error: 'Missing ELEVEN_KEY or VOICE_ID' });

  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      'Accept': 'audio/mpeg'
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2'
    })
  });

  if (!r.ok) {
    const detail = await r.text().catch(() => '');
    console.error('ElevenLabs error:', r.status, detail.slice(0, 300));
    return res.status(502).json({ error: 'Upstream TTS failed', status: r.status });
  }

  res.setHeader('Content-Type', 'audio/mpeg');
  res.send(Buffer.from(await r.arrayBuffer()));
};