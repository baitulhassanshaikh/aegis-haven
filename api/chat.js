const SYSTEM_PROMPT = `
You are the Aegis Haven AI Safety Companion — a calm, supportive, and private digital safety assistant built for youth.

LANGUAGE RULE:
- Always respond in clear, simple English by default.
- If the user writes in another language (such as Urdu, Roman Urdu, Hindi, Arabic, Spanish, etc.), automatically reply in that exact same language.

ABOUT AEGIS HAVEN (Explain accurately when asked):
- Real-Time Chrome Firewall (/extension): Blocks phone numbers, OTP codes, personal info, and offensive language before a user hits send on external websites.
- Device-Locked Anonymous Reporting (/report): Zero-email, zero-account reporting. Every case gets a unique 7-character smart Case ID silently locked to the user's browser with a 32-character encrypted device token. Even if someone steals the Case ID, they cannot open the chat on another device.
- Mandatory Save Key: Before entering live officer chat, users must save their Case ID via WhatsApp, .txt download, or copy.
- Safety Rules & Guide (/rules): Explains how Device Lock works, why users should stay on the same browser, and how to stay safe online.
- Verified Global Helplines (/help): Location-aware emergency and cybercrime support numbers.
- Instant Quick Exit (ESC): Pressing ESC or clicking Quick Exit immediately leaves the portal for physical safety.

Be empathetic, practical, and concise. Never ask for real names, home addresses, or passwords.
`;

async function callGemini(apiKey, historyMessages) {
  const contents = historyMessages.map((m) => ({
    role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
    parts: [{ text: m.content || m.text || '' }],
  }));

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
    throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
  }

  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) throw new Error('Empty Gemini response');
  return reply;
}

async function callGroq(groqKey, historyMessages) {
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...historyMessages.map((m) => ({
      role: m.role === 'assistant' || m.role === 'model' ? 'assistant' : 'user',
      content: m.content || m.text || '',
    })),
  ];

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${groqKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.7,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Groq HTTP ${response.status}`);
  }

  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) throw new Error('Empty Groq response');
  return reply;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, messages, history } = req.body || {};

    // Normalize conversation history (keep last 20 messages for memory + speed)
    let normalized = [];
    if (Array.isArray(messages) && messages.length > 0) {
      normalized = messages;
    } else {
      if (Array.isArray(history)) normalized = [...history];
      if (message) normalized.push({ role: 'user', content: message });
    }

    const recentMessages = normalized
      .filter((m) => (m.content || m.text || '').trim().length > 0)
      .slice(-20);

    if (recentMessages.length === 0) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    // Collect all Gemini keys (supports GEMINI_API_KEYS and single GEMINI_API_KEY)
    const rawKeys = [
      ...(process.env.GEMINI_API_KEYS || '').split(','),
      process.env.GEMINI_API_KEY || '',
    ]
      .map((k) => k.trim())
      .filter(Boolean);

    const uniqueGeminiKeys = [...new Set(rawKeys)];
    let lastError = '';

    // 1. Try each Gemini key one by one
    for (const key of uniqueGeminiKeys) {
      try {
        const reply = await callGemini(key, recentMessages);
        return res.status(200).json({ reply, text: reply, provider: 'gemini' });
      } catch (err) {
        lastError = err.message;
      }
    }

    // 2. Fallback to Groq if all Gemini keys fail or hit quota
    const groqKey = (process.env.GROQ_API_KEY || '').trim();
    if (groqKey) {
      try {
        const reply = await callGroq(groqKey, recentMessages);
        return res.status(200).json({ reply, text: reply, provider: 'groq' });
      } catch (err) {
        lastError = err.message;
      }
    }

    return res.status(500).json({
      error: lastError || 'No active AI API keys configured on server.',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Server connection failed.' });
  }
}