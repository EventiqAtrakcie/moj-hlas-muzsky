// Serverless funkcia: prijme { text, rate }, cez bezkľúčový Microsoft Edge
// Read-Aloud (hlas sk-SK-LukasNeural, mužský) vráti audio/mpeg (MP3).
// Žiadny Azure kľúč nie je potrebný. Nič sa neukladá, nič sa neloguje.
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

const VOICE = 'sk-SK-LukasNeural';
const MAX_LEN = 1500;

function escapeXml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function readRaw(req) {
  return new Promise((resolve, reject) => {
    let d = '';
    req.on('data', (c) => (d += c));
    req.on('end', () => resolve(d));
    req.on('error', reject);
  });
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Použi POST.' });
  }

  try {
    let body = req.body;
    if (!body || typeof body !== 'object') {
      const raw = await readRaw(req);
      body = raw ? JSON.parse(raw) : {};
    }

    let text = (body.text == null ? '' : String(body.text)).trim();
    let rate = (body.rate == null ? '+0%' : String(body.rate)).trim();

    if (!text) return res.status(400).json({ error: 'Chýba text.' });
    if (text.length > MAX_LEN) text = text.slice(0, MAX_LEN);
    if (!/^[+-]?\d{1,3}%$/.test(rate)) rate = '+0%';

    const tts = new MsEdgeTTS({ connectionTimeoutMs: 8000, synthesisTimeoutMs: 20000 });
    await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(escapeXml(text), { rate });

    const chunks = [];
    const buf = await new Promise((resolve, reject) => {
      audioStream.on('data', (c) => chunks.push(c));
      audioStream.on('end', () => resolve(Buffer.concat(chunks)));
      audioStream.on('error', reject);
    });

    if (!buf || !buf.length) {
      return res.status(502).json({ error: 'Hlas sa teraz nepodarilo vytvoriť. Skús to znova.' });
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(buf.length));
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(buf);
  } catch (err) {
    return res
      .status(502)
      .json({ error: 'Hlasová služba teraz nie je dostupná. Skús to prosím o chvíľu.' });
  }
};
