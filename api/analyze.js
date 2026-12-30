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
  const lower = text.toLowerCase();
  const signals = [];
  let score = 0;

  const rules = [
    {
      pattern: /(don'?t tell|secret|kisi ko mat|mat batana|keep it between us|hide from)/i,
      label: 'Secrecy / isolation pressure',
      points: 35,
    },
    {
      pattern: /(meet alone|akele milo|come alone|private place|don'?t bring anyone)/i,
      label: 'Pressure to meet privately / alone',
      points: 40,
    },
    {
      pattern: /(leak|post your|viral|blackmail|send photo|send pic|nude|video call)/i,
      label: 'Threat, extortion, or inappropriate media request',
      points: 45,
    },
    {
      pattern: /(otp|password|pin|verification code|send money|easypaisa|jazzcash|gift card)/i,
      label: 'Financial / credential harvesting attempt',
      points: 30,
    },
    {
      pattern: /(trust me|nobody understands you|only i care|send me a selfie|how old are you)/i,
      label: 'Emotional manipulation / boundary testing',
      points: 20,
    },
  ];

  for (const r of rules) {
    if (r.pattern.test(lower)) {
      signals.push(r.label);
      score += r.points;
    }
  }

  return { score: Math.min(95, score), signals };
}

async function callGemini(apiKey, model, prompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.15,
            responseMimeType: 'application/json',
          },
        }),
      }
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error?.message || `HTTP ${response.status}`);
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty Gemini response');
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  // CORS headers for Chrome Extension (Aegis Firewall)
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

    const rawKeys = [
      ...(process.env.GEMINI_API_KEYS || '').split(','),
      process.env.GEMINI_API_KEY || '',
    ]
      .map((k) => k.trim())
      .filter(Boolean);
    const uniqueKeys = [...new Set(rawKeys)];

    const prompt = `You are a youth online safety AI for Aegis Haven / Aegis Firewall.
Analyze these recent chat messages for grooming, emotional manipulation, secrecy pressure, threats/blackmail, unsafe meetup pressure, or OTP/financial scams (in English, Urdu, or Roman Urdu).

Return ONLY a valid JSON object:
{
  "risk_score": 0,
  "verdict": "SAFE" | "CAUTION" | "DANGER",
  "category": "Normal" | "Grooming" | "Blackmail / Threat" | "Manipulation" | "Scam / OTP",
  "reason": "1-2 short sentences in simple English explaining why this is safe or risky.",
  "signals": ["up to 3 short red flags found, or empty array if safe"]
}

Chat Snippet:
${combinedText}`;

    for (const key of uniqueKeys) {
      try {
        const raw = await callGemini(key, 'gemini-3.5-flash-lite', prompt);
        const parsed = extractJsonObject(raw);
        const score = Math.max(heuristic.score, Math.min(100, Math.round(Number(parsed.risk_score) || 0)));
        const verdict = score >= 65 ? 'DANGER' : score >= 30 ? 'CAUTION' : 'SAFE';
        return res.status(200).json({
          risk_score: score,
          verdict,
          category: parsed.category || 'Normal',
          reason: parsed.reason || 'Conversation tone analyzed.',
          signals: [...new Set([...heuristic.signals, ...(parsed.signals || [])])].slice(0, 4),
          ai_used: true,
        });
      } catch {
        // try next key
      }
    }

    // Heuristic fallback if AI keys are busy
    const verdict = heuristic.score >= 65 ? 'DANGER' : heuristic.score >= 30 ? 'CAUTION' : 'SAFE';
    return res.status(200).json({
      risk_score: heuristic.score,
      verdict,
      category: heuristic.score >= 30 ? 'Manipulation / Scam' : 'Normal',
      reason: heuristic.signals.length
        ? 'Potential manipulation or safety red flags detected in this message.'
        : 'No strong manipulation or scam patterns detected.',
      signals: heuristic.signals,
      ai_used: false,
    });
  } catch {
    return res.status(500).json({ error: 'Analysis failed.' });
  }
}