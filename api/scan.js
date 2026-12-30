const SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'is.gd',
  'cutt.ly',
  'shorturl.at',
  'tiny.cc',
  'ow.ly',
  'buff.ly',
]);

const RISKY_TLDS = new Set([
  'xyz', 'top', 'click', 'loan', 'zip', 'mov', 'gq', 'ml',
  'tk', 'cf', 'ga', 'buzz', 'rest', 'work', 'support', 'icu',
  'shop', 'online', 'site', 'live', 'vip', 'win',
]);

const BRAND_DOMAINS = {
  paypal: ['paypal.com'],
  whatsapp: ['whatsapp.com', 'wa.me'],
  instagram: ['instagram.com'],
  facebook: ['facebook.com', 'fb.com'],
  google: ['google.com'],
  apple: ['apple.com', 'icloud.com'],
  microsoft: ['microsoft.com', 'live.com', 'office.com', 'outlook.com'],
  netflix: ['netflix.com'],
  binance: ['binance.com'],
  easypaisa: ['easypaisa.com.pk'],
  jazzcash: ['jazzcash.com.pk'],
  hbl: ['hbl.com'],
  meezan: ['meezanbank.com'],
  sadapay: ['sadapay.pk'],
  nayapay: ['nayapay.com'],
  nadra: ['nadra.gov.pk'],
  fia: ['fia.gov.pk'],
  bisp: ['bisp.gov.pk'],
  nccia: ['nccia.gov.pk'],
};

const LURE_KEYWORDS = [
  'login', 'signin', 'verify', 'verification', 'otp', 'password',
  'reset', 'secure', 'update', 'claim', 'prize', 'reward',
  'wallet', 'kyc', 'urgent', 'suspended', 'bonus', 'gift', 'unlock',
  'bank', 'refund', 'giveaway',
];

function isOfficialDomain(hostname, allowedList) {
  return allowedList.some(
    (official) => hostname === official || hostname.endsWith(`.${official}`)
  );
}

function analyzeUrlHeuristics(rawInput) {
  const trimmed = String(rawInput || '').trim();
  const flags = [];
  let score = 0;

  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return {
      normalizedUrl: trimmed,
      hostname: '',
      score: 95,
      flags: ['Dangerous non-web URI scheme detected (possible script/payload link).'],
      valid: true,
    };
  }

  let candidate = trimmed;
  let protocolAssumed = false;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
    protocolAssumed = true;
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      normalizedUrl: trimmed,
      hostname: '',
      score: 0,
      flags: [],
      valid: false,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const pathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const hostParts = host.split('.').filter(Boolean);
  const tld = hostParts.length > 1 ? hostParts[hostParts.length - 1] : '';

  if (hostParts.length < 2 && !/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    return {
      normalizedUrl: trimmed,
      hostname: host,
      score: 0,
      flags: [],
      valid: false,
    };
  }

  if (!protocolAssumed && parsed.protocol === 'http:') {
    score += 18;
    flags.push('Uses unencrypted HTTP instead of HTTPS.');
  }

  if (trimmed.includes('@')) {
    score += 35;
    flags.push('Contains "@" symbol, often used to hide the real destination website.');
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) {
    score += 35;
    flags.push('Uses a raw IP address instead of a legitimate domain name.');
  }

  if (host.includes('xn--')) {
    score += 30;
    flags.push('Contains Punycode ("xn--") characters that may mimic a trusted brand.');
  }

  if (SHORTENERS.has(host)) {
    score += 22;
    flags.push(`Uses a URL shortener (${host}), which hides the final destination.`);
  }

  if (RISKY_TLDS.has(tld)) {
    score += 20;
    flags.push(`Uses a domain extension (.${tld}) frequently abused in phishing campaigns.`);
  }

  const hyphenCount = (host.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    score += 15;
    flags.push(`Domain contains many hyphens (${hyphenCount}), common in fake lookalike sites.`);
  }

  if (hostParts.length >= 4) {
    score += 15;
    flags.push('Uses deeply nested subdomains, sometimes used to disguise the real host.');
  }

  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    score += 15;
    flags.push(`Uses a non-standard port (:${parsed.port}).`);
  }

  if (trimmed.length > 120) {
    score += 10;
    flags.push('Unusually long URL, which can obscure deceptive parameters.');
  }

  for (const [brand, allowed] of Object.entries(BRAND_DOMAINS)) {
    const boundaryRegex = new RegExp(`(^|[^a-z0-9])${brand}([^a-z0-9]|$)`, 'i');
    if (boundaryRegex.test(host) && !isOfficialDomain(host, allowed)) {
      score += 45;
      flags.push(
        `Mentions "${brand}" in the hostname, but is NOT an official ${allowed[0]} domain.`
      );
      break;
    }
  }

  const matchedKeywords = LURE_KEYWORDS.filter(
    (kw) => host.includes(kw) || pathAndQuery.includes(kw)
  );
  if (matchedKeywords.length >= 2) {
    score += Math.min(28, matchedKeywords.length * 10);
    flags.push(
      `Contains multiple urgent/credential keywords: ${matchedKeywords.slice(0, 4).join(', ')}.`
    );
  } else if (matchedKeywords.length === 1) {
    score += 8;
    flags.push(`Contains sensitive action keyword: "${matchedKeywords[0]}".`);
  }

  return {
    normalizedUrl: protocolAssumed ? parsed.href : trimmed,
    hostname: host,
    score: Math.min(98, score),
    flags,
    valid: true,
  };
}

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

function normalizeResult(raw, fallbackScore = 0, fallbackFlags = [], targetType = 'url') {
  const numScore = Number(raw?.risk_score);
  const riskScore = Number.isFinite(numScore)
    ? Math.max(0, Math.min(100, Math.round(numScore)))
    : Math.max(0, Math.min(100, Math.round(fallbackScore)));

  let verdict = String(raw?.verdict || '').toUpperCase().trim();
  if (!['LOW RISK', 'SUSPICIOUS', 'HIGH RISK'].includes(verdict)) {
    verdict = riskScore >= 65 ? 'HIGH RISK' : riskScore >= 30 ? 'SUSPICIOUS' : 'LOW RISK';
  }

  let confidence = String(raw?.confidence || 'Medium').trim();
  if (!['Low', 'Medium', 'High'].includes(confidence)) {
    confidence = 'Medium';
  }

  const aiIndicators = Array.isArray(raw?.indicators)
    ? raw.indicators.map((i) => String(i).trim()).filter(Boolean)
    : [];

  const combined = [...new Set([...fallbackFlags, ...aiIndicators])].slice(0, 7);

  const defaultSummary =
    targetType === 'image'
      ? 'Visual indicator review completed. Always verify suspicious media independently.'
      : 'Passive URL structure review completed without opening the link.';

  const defaultAction =
    riskScore >= 65
      ? 'Do NOT open this link, enter passwords/OTPs, or pay money. Consider saving evidence and submitting an incident report.'
      : riskScore >= 30
      ? 'Proceed cautiously. Verify the sender through an official website or trusted contact before interacting.'
      : 'No strong scam patterns appeared in this check, but stay cautious if an unexpected sender pressures you.';

  return {
    risk_score: riskScore,
    verdict,
    confidence,
    summary: String(raw?.summary || defaultSummary).trim(),
    indicators: combined,
    recommended_action: String(raw?.recommended_action || defaultAction).trim(),
  };
}

async function callGemini(apiKey, model, parts) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
  }
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty Gemini response');
  return text;
}

async function callGroq(groqKey, model, prompt) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${groqKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Groq HTTP ${response.status}`);
  }
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty Groq response');
  return text;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { mode } = body;

    const rawKeys = [
      ...(process.env.GEMINI_API_KEYS || '').split(','),
      process.env.GEMINI_API_KEY || '',
    ]
      .map((k) => k.trim())
      .filter(Boolean);
    const uniqueGeminiKeys = [...new Set(rawKeys)];

    // ---------- MODE 1: URL / PHISHING CHECK ----------
    if (mode === 'url') {
      const urlInput = String(body.url || '').trim();
      const context = String(body.context || '').trim().slice(0, 400);

      if (!urlInput) {
        return res.status(400).json({ error: 'Please enter a link (URL) to scan.' });
      }
      if (urlInput.length > 2000) {
        return res.status(400).json({ error: 'URL is too long.' });
      }

      const heuristics = analyzeUrlHeuristics(urlInput);
      if (!heuristics.valid) {
        return res.status(400).json({
          error: 'Please enter a valid web link (for example: https://example.com).',
        });
      }

      const prompt = `You are a cybersecurity phishing analyst for Aegis Haven (a youth digital safety platform).
Analyze this URL PASSIVELY (you cannot browse it; evaluate domain structure, brand impersonation, scam/social-engineering cues, and any user note).

Do NOT overclaim certainty. Return ONLY a valid JSON object matching this exact schema:
{
  "risk_score": 0,
  "verdict": "LOW RISK" | "SUSPICIOUS" | "HIGH RISK",
  "confidence": "Low" | "Medium" | "High",
  "summary": "2 concise sentences in clear English explaining what stands out.",
  "indicators": ["up to 4 concise specific observations"],
  "recommended_action": "1-2 clear, safe next steps for the user."
}

URL Submitted: ${heuristics.normalizedUrl}
Parsed Hostname: ${heuristics.hostname || 'N/A'}
Pre-computed Heuristic Score: ${heuristics.score}/100
Pre-computed Structural Flags: ${heuristics.flags.length ? heuristics.flags.join(' | ') : 'None'}
Optional User Context (where they received it): ${context || 'Not provided'}`;

      const geminiModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
      for (const key of uniqueGeminiKeys) {
        for (const model of geminiModels) {
          try {
            const raw = await callGemini(key, model, [{ text: prompt }]);
            const parsedJson = extractJsonObject(raw);
            // Keep heuristic floor so clear brand impersonations aren't underrated
            const blendedScore = Math.max(
              heuristics.score,
              Number(parsedJson?.risk_score) || 0
            );
            const result = normalizeResult(
              { ...parsedJson, risk_score: blendedScore },
              heuristics.score,
              heuristics.flags,
              'url'
            );
            return res.status(200).json({
              ...result,
              target: heuristics.normalizedUrl,
              ai_used: true,
              provider: `gemini:${model}`,
            });
          } catch {
            // Try next key/model
          }
        }
      }

      const groqKey = (process.env.GROQ_API_KEY || '').trim();
      if (groqKey) {
        const groqModels = ['openai/gpt-oss-20b', 'meta-llama/llama-4-scout-17b-16e-instruct'];
        for (const model of groqModels) {
          try {
            const raw = await callGroq(groqKey, model, prompt);
            const parsedJson = extractJsonObject(raw);
            const blendedScore = Math.max(
              heuristics.score,
              Number(parsedJson?.risk_score) || 0
            );
            const result = normalizeResult(
              { ...parsedJson, risk_score: blendedScore },
              heuristics.score,
              heuristics.flags,
              'url'
            );
            return res.status(200).json({
              ...result,
              target: heuristics.normalizedUrl,
              ai_used: true,
              provider: `groq:${model}`,
            });
          } catch {
            // Try next model
          }
        }
      }

      // Passive heuristic-only fallback so the scanner still works during outages
      const fallbackResult = normalizeResult(
        {
          risk_score: heuristics.score,
          confidence: 'Low',
          summary: heuristics.flags.length
            ? 'Structural checks found patterns often associated with deceptive or phishing links. AI deep review was temporarily unavailable.'
            : 'No obvious structural phishing markers were detected. AI deep review was temporarily unavailable, so still verify unknown senders independently.',
        },
        heuristics.score,
        heuristics.flags,
        'url'
      );

      return res.status(200).json({
        ...fallbackResult,
        target: heuristics.normalizedUrl,
        ai_used: false,
        provider: 'heuristics-only',
      });
    }

    // ---------- MODE 2: IMAGE / DEEPFAKE & SCAM CHECK ----------
    if (mode === 'image') {
      const imageData = String(body.image_data || '');
      const context = String(body.context || '').trim().slice(0, 400);

      const match = imageData.match(
        /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/
      );
      if (!match) {
        return res.status(400).json({
          error: 'Please upload a valid JPG, PNG, or WebP image.',
        });
      }

      const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
      const base64Clean = match[2].replace(/\s+/g, '');
      const approxBytes = base64Clean.length * 0.75;
      if (approxBytes > 4 * 1024 * 1024) {
        return res.status(400).json({
          error: 'Image is too large after compression. Please try a smaller image.',
        });
      }

      if (uniqueGeminiKeys.length === 0) {
        return res.status(500).json({
          error: 'No Gemini API keys configured for image inspection.',
        });
      }

      const prompt = `You are a digital media safety and scam-verification assistant for Aegis Haven (a youth safety platform).
Inspect the attached image carefully for:
1. Visible clues of AI generation, deepfake face-swap, or photo manipulation (unnatural lighting/shadows, distorted hands/eyes/teeth/ears, warped background lines/text, inconsistent skin texture, cut-out edges).
2. Signs of online scam, phishing, fake payment receipt, impersonation, or extortion/threat screenshot (mismatched fonts, edited amounts/dates, suspicious URLs, urgency/OTP demands, intimidation).

HONESTY RULES:
- Visual AI checks cannot prove 100% whether a photo is real or AI-generated. Be candid about uncertainty, especially for low-resolution or heavily compressed images.
- If the image is a normal everyday screenshot/photo with no clear manipulation or scam indicators, keep risk_score low (0-25) and verdict "LOW RISK".

Return ONLY a valid JSON object matching this exact schema:
{
  "risk_score": 0,
  "verdict": "LOW RISK" | "SUSPICIOUS" | "HIGH RISK",
  "confidence": "Low" | "Medium" | "High",
  "summary": "2-3 clear sentences describing what you actually see and your manipulation/scam assessment.",
  "indicators": ["up to 5 concrete visual clues observed, or clear note that no strong red flags appeared"],
  "recommended_action": "1-2 practical safety recommendations (e.g. reverse image search, verify via trusted channel, preserve original file as evidence)."
}

Optional User Context: ${context || 'Not provided'}`;

      const parts = [
        { text: prompt },
        { inlineData: { mimeType, data: base64Clean } },
      ];

      const errors = [];
      const visionModels = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
      for (const key of uniqueGeminiKeys) {
        for (const model of visionModels) {
          try {
            const raw = await callGemini(key, model, parts);
            const parsedJson = extractJsonObject(raw);
            const result = normalizeResult(parsedJson, 0, [], 'image');
            return res.status(200).json({
              ...result,
              ai_used: true,
              provider: `gemini:${model}`,
            });
          } catch (err) {
            errors.push(`Gemini(${model}): ${err.message}`);
          }
        }
      }

      return res.status(502).json({
        error: `Image analysis temporarily unavailable. ${errors[0] || ''}`.trim(),
      });
    }

    return res.status(400).json({ error: 'Invalid scan mode. Use "url" or "image".' });
  } catch {
    return res.status(500).json({ error: 'Failed to complete safety scan.' });
  }
}