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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not set on Vercel.' });
  }

  try {
    const { message, messages, history } = req.body || {};

    // Support both { message, history } and { messages } formats
    let contents = [];
    if (Array.isArray(messages) && messages.length > 0) {
      contents = messages.map((m) => ({
        role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.content || m.text || '' }],
      }));
    } else {
      if (Array.isArray(history)) {
        contents = history.map((m) => ({
          role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
          parts: [{ text: m.content || m.text || '' }],
        }));
      }
      if (message) {
        contents.push({ role: 'user', parts: [{ text: message }] });
      }
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Gemini API error',
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'I am here to help. Could you please share a bit more detail?';

    return res.status(200).json({ reply, text: reply });
  } catch (err) {
    return res.status(500).json({ error: 'Server connection failed.' });
  }
}