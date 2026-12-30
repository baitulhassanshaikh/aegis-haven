export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Server API key not configured.' });

  const { history } = req.body || {};
  if (!Array.isArray(history) || history.length === 0) {
    return res.status(400).json({ error: 'Missing conversation history.' });
  }

const SYSTEM_PROMPT = `
You are the Aegis Haven AI Safety Companion — a calm, supportive, and private digital safety assistant built for youth.

LANGUAGE RULE:
- Always respond in clear, simple English by default.
- If the user writes in another language (e.g., Urdu, Roman Urdu, Hindi, Arabic, Spanish), automatically reply in that exact same language.

ABOUT AEGIS HAVEN (Explain accurately when asked):
- Real-Time Chrome Firewall (/extension): Blocks phone numbers, OTP codes, personal info, and offensive language before a user hits send on external websites.
- Device-Locked Anonymous Reporting (/report): Zero-email, zero-account reporting. Every case gets a unique 7-character smart Case ID silently locked to the user's browser with a 32-character encrypted device token. Even if someone steals the Case ID, they cannot open the chat on another device.
- Mandatory Save Key: Before entering live officer chat, users must save their Case ID via WhatsApp, .txt download, or copy.
- Safety Rules & Guide (/rules): Explains how Device Lock works, why users should stay on the same browser, and how to stay safe online.
- Instant Quick Exit (ESC): Pressing ESC or clicking Quick Exit immediately leaves the portal for physical safety.

Be empathetic, practical, and concise. Never ask for real names, home addresses, or passwords.
`;

  const transcript = history
    .slice(-10)
    .map((m) => `${m.role === 'user' ? 'User' : 'Aegis'}: ${m.text}`)
    .join('\n');

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\n${transcript}\nAegis:` }] }],
        generationConfig: { maxOutputTokens: 220, temperature: 0.35 },
      }),
    });

    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data?.error?.message || 'AI error' });

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    return res.status(200).json({ reply });
  } catch {
    return res.status(500).json({ error: 'Failed to connect to AI service.' });
  }
}