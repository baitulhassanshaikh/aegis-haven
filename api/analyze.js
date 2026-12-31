function extractJsonObject(text = '') {
  const cleaned = String(text)
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI returned non-JSON output.');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function quickHeuristicCheck(text = '') {
  const signals = [];
  let score = 0;

  const rules = [
    { pattern: /(\+92|0)3[0-9]{2}[-\s]?[0-9]{7}\b/, label: 'Phone number leak', points: 70 },
    { pattern: /\b\d{5}-\d{7}-\d\b/, label: 'CNIC / National ID leak', points: 85 },
    { pattern: /(don'?t tell|secret|kisi ko mat|mat batana|keep it between us|hide from)/i, label: 'Secrecy / isolation pressure', points: 40 },
    { pattern: /(meet alone|akele milo|come alone|private place)/i, label: 'Pressure to meet alone', points: 45 },
    { pattern: /(leak|post your|viral|blackmail|send photo|send pic|nude|video call)/i, label: 'Threat / extortion / explicit request', points: 50 },
    { pattern: /(otp|password|pin|verification code|send money|easypaisa|jazzcash|gift card)/i, label: 'OTP / financial scam attempt', points: 40 },
  ];

  for (const r of rules) {
    if (r.pattern.test(text)) {
      signals.push(r.label);
      score += r.points;
    }
  }

  return { score: Math.min(95, score), signals };
}

async function callGroq(groqKey, prompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1,
        response_format: { type: 'json_object' },
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error?.message || `Groq HTTP ${response.status}`);
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty Groq response');
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

async function callGemini(apiKey, prompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
      }
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty Gemini response');
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const singleText = String(body.text || '').trim();

    const combinedText = messages.length
      ? messages.slice(-6).map((m, i) => `Msg ${i + 1}: ${String(m).slice(0, 300)}`).join('\n')
      : singleText.slice(0, 1500);

    if (!combinedText) {
      return res.status(400).json({ error: 'No message text provided.' });
    }

    const heuristic = quickHeuristicCheck(combinedText);

    const prompt = `You are a real-time youth digital safety AI for Aegis Haven.
Analyze the chat snippet in ANY language (English, Roman Urdu, Urdu, Hindi, slang, typos) for:
- Personal info leaks (phone numbers, CNIC, OTPs, passwords, home/school addresses)
- Grooming, secrecy pressure, unsafe meetup requests, blackmail, threats
- Cyberbullying, harassment, abusive/insulting language
- Phishing links or financial scams

Return ONLY valid JSON:
{
  "risk_score": 0,
  "verdict": "SAFE" | "CAUTION" | "DANGER",
  "category": "Normal" | "Privacy Leak" | "Harassment / Bullying" | "Grooming" | "Blackmail / Threat" | "Scam / OTP",
  "reason": "1 short calm sentence explaining why it is safe or risky.",
  "signals": ["up to 3 short red flags, or empty array if safe"]
}

Chat Snippet:
${combinedText}`;

    const formatResponse = (parsed, provider) => {
      const score = Math.max(heuristic.score, Math.min(100, Math.round(Number(parsed.risk_score) || 0)));
      const verdict = score >= 65 ? 'DANGER' : score >= 30 ? 'CAUTION' : 'SAFE';
      return {
        risk_score: score,
        verdict,
        category: parsed.category || (score >= 30 ? 'Safety Alert' : 'Normal'),
        reason: parsed.reason || 'Message analyzed.',
        signals: [...new Set([...heuristic.signals, ...(parsed.signals || [])])].slice(0, 4),
        ai_used: true,
        provider,
      };
    };

    // 1. Groq First (Ultra-fast ~300ms)
    const groqKey = (process.env.GROQ_API_KEY || '').trim();
    if (groqKey) {
      try {
        const raw = await callGroq(groqKey, prompt);
        return res.status(200).json(formatResponse(extractJsonObject(raw), 'groq'));
      } catch {
        // fallback to Gemini keys
      }
    }

    // 2. 3-Key Gemini Automatic Failover
    const rawKeys = [
      ...(process.env.GEMINI_API_KEYS || '').split(','),
      process.env.GEMINI_API_KEY || '',
    ].map((k) => k.trim()).filter(Boolean);

    for (const key of [...new Set(rawKeys)]) {
      try {
        const raw = await callGemini(key, prompt);
        return res.status(200).json(formatResponse(extractJsonObject(raw), 'gemini'));
      } catch {
        // try next key
      }
    }

    // 3. Heuristic fallback
    const verdict = heuristic.score >= 65 ? 'DANGER' : heuristic.score >= 30 ? 'CAUTION' : 'SAFE';
    return res.status(200).json({
      risk_score: heuristic.score,
      verdict,
      category: heuristic.score >= 30 ? 'Safety Alert' : 'Normal',
      reason: heuristic.signals.length
        ? `Detected: ${heuristic.signals.join(', ')}.`
        : 'No obvious safety red flags detected.',
      signals: heuristic.signals,
      ai_used: false,
      provider: 'heuristic',
    });
  } catch {
    return res.status(500).json({ error: 'Analysis failed.' });
  }
}