export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Server API key not configured.' });

  const { history } = req.body || {};
  if (!Array.isArray(history) || history.length === 0) {
    return res.status(400).json({ error: 'Missing conversation history.' });
  }

  const systemPrompt = `You are Aegis Haven, a calm, grounded, supportive youth digital safety advisor.
Rules:
- Remember previous messages in this conversation.
- Reply warmly and clearly in 2 to 4 short sentences.
- Match the user's language (English, Roman Urdu, or Urdu).
- Never ask for real name, phone number, home address, or passwords.
- Give practical next steps (do not pay scammers, save screenshots, block account, tell a trusted adult).
- If the case involves blackmail, threats, scams, or danger, gently remind them they can file an anonymous report on the Report page.`;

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