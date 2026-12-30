import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

async function callGemini(apiKey, model, prompt) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3 },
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
      temperature: 0.3,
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
    const {
      case_id,
      case_code,
      admin_password,
      device_token,
      jurisdiction = 'pakistan',
      language = 'English',
      caseData: clientCaseData,
      messages: clientMessages,
    } = req.body || {};

    const targetId = (case_id || case_code || clientCaseData?.id || '').trim();
    const isAdmin =
      process.env.ADMIN_PASSWORD &&
      admin_password === process.env.ADMIN_PASSWORD;

    let caseRecord = null;
    let messageRows = [];

    if (isAdmin && targetId) {
      const { data: dbCase, error: caseErr } = await supabase
        .from('cases')
        .select('*')
        .eq('id', targetId)
        .single();

      if (caseErr || !dbCase) {
        return res.status(404).json({ error: 'Case not found.' });
      }
      caseRecord = dbCase;

      const { data: dbMsgs } = await supabase
        .from('case_messages')
        .select('id, sender, text, image_data, created_at')
        .eq('case_id', targetId)
        .order('created_at', { ascending: true });

      messageRows = dbMsgs || [];
    } else if (device_token && targetId) {
      const { data: dbCase } = await supabase
        .from('cases')
        .select('*')
        .eq('id', targetId)
        .single();

      if (
        !dbCase ||
        !dbCase.device_token_hash ||
        dbCase.device_token_hash !== hashToken(device_token)
      ) {
        return res.status(403).json({ error: 'Unauthorized device access.' });
      }
      caseRecord = dbCase;

      const { data: dbMsgs } = await supabase
        .from('case_messages')
        .select('id, sender, text, image_data, created_at')
        .eq('case_id', targetId)
        .order('created_at', { ascending: true });

      messageRows = dbMsgs || [];
    } else if (clientCaseData && (clientCaseData.id || clientCaseData.summary || clientCaseData.description)) {
      // Uses only the caller's own active session data (no privileged DB read)
      caseRecord = clientCaseData;
      messageRows = Array.isArray(clientMessages) ? clientMessages : [];
    } else {
      return res.status(401).json({ error: 'Case authorization or active case data required.' });
    }

    const caseId = caseRecord.id || caseRecord.case_code || 'UNKNOWN';
    const category = caseRecord.category || caseRecord.issue_type || 'Cyber Incident';
    const urgency = caseRecord.severity || caseRecord.urgency || 'Standard';
    const summary = caseRecord.summary || caseRecord.description || 'Not provided.';
    const city = caseRecord.city || 'Not specified';
    const country = caseRecord.country || (jurisdiction === 'pakistan' ? 'Pakistan' : 'Not specified');
    const age = caseRecord.age || 'Not disclosed';
    const alias = caseRecord.name || 'Anonymous Reporter';
    const createdAt = caseRecord.created_at
      ? new Date(caseRecord.created_at).toUTCString()
      : new Date().toUTCString();

    let imageCount = 0;
    const transcript = messageRows
      .slice(-40)
      .map((m, i) => {
        const hasImg = Boolean(m.image_data);
        if (hasImg) imageCount += 1;
        const senderLabel =
          m.sender === 'officer' || m.sender === 'admin'
            ? 'Safety Officer'
            : 'Complainant';
        const ts = m.created_at
          ? new Date(m.created_at).toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
          : 'Timestamp N/A';
        const text = (m.text || m.message || '').trim();
        const imgNote = hasImg ? ' [Screenshot/Image Evidence Attached]' : '';
        return `${i + 1}. [${ts}] ${senderLabel}: ${text || '(No text)'}${imgNote}`;
      })
      .join('\n');

    const authorityHeader =
      jurisdiction === 'pakistan'
        ? `The Director / In-Charge, National Cyber Crime Reporting Unit (FIA Cyber Crime Wing / NCCIA — verify current office before filing), ${city}, Pakistan`
        : `To the Cyber Crime Investigation Unit / Law Enforcement Authority, ${city}, ${country}`;

    const prompt = `You are a legal-documentation assistant for Aegis Haven (a youth digital safety platform).
Draft a clear, formal, ready-to-review cybercrime complaint application in ${language}.

Strict rules:
- Use formal, respectful, factual language suitable for law enforcement submission.
- Do NOT invent fake phone numbers, CNICs, emails, home addresses, perpetrator names, or specific statutory section numbers you are not sure apply. Where a personal ID/contact is required for official filing, leave clean blanks like: [Full Legal Name], [Phone Number], [CNIC / National ID], [Email Address].
- Clearly distinguish facts reported in the case from statements recorded in chat logs.
- Note that this is an AI-assisted draft prepared from an anonymous report and should be reviewed by a parent/guardian, lawyer, or officer before official filing.

Target Authority:
${authorityHeader}

Case Metadata:
- Reference Case ID: ${caseId}
- Reporter Alias / Age: ${alias} (Age: ${age})
- Incident Category: ${category}
- Urgency / Severity: ${urgency}
- Location: ${city}, ${country}
- Date Reported: ${createdAt}
- Attached Image/Screenshot Evidence Count: ${imageCount}

Incident Summary:
${summary}

Chronological Chat Log:
${transcript || 'No chat messages recorded beyond initial report.'}

Structure the output cleanly with these sections:
1. Subject Line
2. Formal Addressee & Date
3. Complainant Details (blank fields for filing)
4. Statement of Facts (structured chronologically)
5. Summary of Digital Evidence Available (including screenshot count and Case ID reference)
6. Relief / Action Requested (investigation, preservation of records, guidance on immediate protection)
7. Declaration & Signature Block`;

    const errors = [];
    const rawKeys = [
      ...(process.env.GEMINI_API_KEYS || '').split(','),
      process.env.GEMINI_API_KEY || '',
    ]
      .map((k) => k.trim())
      .filter(Boolean);

    const uniqueGeminiKeys = [...new Set(rawKeys)];
    const geminiModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];

    for (const key of uniqueGeminiKeys) {
      for (const model of geminiModels) {
        try {
          const complaint = await callGemini(key, model, prompt);
          return res.status(200).json({
            complaint,
            meta: {
              case_id: caseId,
              jurisdiction,
              evidence_count: messageRows.length,
              image_count: imageCount,
              generated_at: new Date().toISOString(),
            },
            provider: `gemini:${model}`,
          });
        } catch (err) {
          errors.push(`Gemini(${model}): ${err.message}`);
        }
      }
    }

    const groqKey = (process.env.GROQ_API_KEY || '').trim();
    if (groqKey) {
      const groqModels = [
        'openai/gpt-oss-20b',
        'meta-llama/llama-4-scout-17b-16e-instruct',
      ];
      for (const model of groqModels) {
        try {
          const complaint = await callGroq(groqKey, model, prompt);
          return res.status(200).json({
            complaint,
            meta: {
              case_id: caseId,
              jurisdiction,
              evidence_count: messageRows.length,
              image_count: imageCount,
              generated_at: new Date().toISOString(),
            },
            provider: `groq:${model}`,
          });
        } catch (err) {
          errors.push(`Groq(${model}): ${err.message}`);
        }
      }
    }

    return res.status(500).json({
      error: errors.join(' | ') || 'No active AI API keys configured.',
    });
  } catch {
    return res.status(500).json({ error: 'Failed to generate complaint draft.' });
  }
}