module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const text = String((req.body && req.body.text) || '').slice(0, 300);
  if (!text) return res.status(400).end();
  const r = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${process.env.VOICE_ID}`,
    { method: 'POST',
      headers: { 'xi-api-key': process.env.ELEVEN_KEY,
                 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2' }) });
  if (!r.ok) return res.status(502).end();
  res.setHeader('Content-Type', 'audio/mpeg');
  res.send(Buffer.from(await r.arrayBuffer()));
};