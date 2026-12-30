export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ ok: false, error: 'Server API key missing.' });

  const text = (req.body?.text || '').trim();
  if (!text) return res.status(200).json({ ok: true, reply: 'SAFE' });

  const prompt = `You are a universal real-time AI safety & privacy firewall for youth.
Understand ANY language, script, slang, abbreviation, or typo (English, Roman Urdu, Urdu, Hindi, etc.).

No keywords are given — use full intelligence to judge if the message is unsafe. Flag if it contains:
- ANY personal or private info about the user OR someone else (any phone/code/OTP/PIN/ID/password/address/school/location/account/API key — even partial or disguised).
- ANY abusive, hateful, sexual, explicit, harassing, blackmail, threat, or self-harm content.
- ANY scam, phishing, fraud, or unsafe meetup/home-alone situation.

If SAFE, reply EXACTLY: SAFE
If UNSAFE, reply in 1 short, calm sentence in the user's language style starting with "CAUTION: " or "HIGH RISK: ".

Message: """${text.slice(0, 800)}"""`;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 60,
          temperature: 0,
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(502).json({ ok: false, error: data?.error?.message || `HTTP ${response.status}` });
    }

    const reply = (data?.candidates?.[0]?.content?.parts?.[0]?.text || 'SAFE').trim();
    return res.status(200).json({ ok: true, reply });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Server error' });
  }
}