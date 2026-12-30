import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const generateSmartCode = ({ country = 'XX', age = '0', city = 'X', description = '' }) => {
  const c2 = (country.replace(/[^a-zA-Z]/g, '').slice(0, 2) || 'XX').toUpperCase();
  const a1 = String(age).replace(/\D/g, '').slice(-1) || '0';
  const words = description.trim().split(/\s+/).filter(Boolean);
  const avgLen = words.length
    ? Math.min(9, Math.round(words.join('').length / words.length))
    : 0;
  const city1 = (city.replace(/[^a-zA-Z]/g, '').slice(0, 1) || 'X').toUpperCase();
  const rand2 = crypto.randomBytes(2).toString('hex').slice(0, 2).toUpperCase();
  return `${c2}${a1}${avgLen}${city1}${rand2}`;
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { action } = req.body || {};

  try {
    // --- USER: CREATE CASE ---
    if (action === 'create') {
      const { name, age, issue_type, urgency, city, country, description } = req.body;
      const case_id = generateSmartCode({ country, age, city, description });
      const device_token = crypto.randomBytes(16).toString('hex');
      const device_token_hash = hashToken(device_token);

      const { data, error } = await supabase
        .from('cases')
        .insert([
          {
            id: case_id,
            name,
            age,
            category: issue_type,
            severity: urgency,
            city,
            country,
            summary: description,
            status: 'New',
            device_token_hash,
          },
        ])
        .select()
        .single();

      if (error) return res.status(400).json({ error: error.message });

      await supabase.from('case_messages').insert([
        {
          case_id,
          sender: 'officer',
          text: `Case ${case_id} is now open. You can safely share more details or screenshots here.`,
        },
      ]);

      return res.status(200).json({ case_code: case_id, case_id, device_token, caseData: data });
    }

    // --- USER: GET MESSAGES ---
    if (action === 'get_messages') {
      const caseId = req.body.case_id || req.body.case_code;
      const { device_token } = req.body;
      if (!caseId || !device_token) {
        return res.status(403).json({ error: 'Device authentication required.' });
      }

      const { data: caseRow } = await supabase
        .from('cases')
        .select('id, device_token_hash, status')
        .eq('id', caseId)
        .single();

      if (!caseRow || caseRow.device_token_hash !== hashToken(device_token)) {
        return res.status(403).json({ error: 'Access denied: Unrecognized device.' });
      }

      const { data: messages } = await supabase
        .from('case_messages')
        .select('*')
        .eq('case_id', caseId)
        .order('created_at', { ascending: true });

      return res.status(200).json({ messages: messages || [], status: caseRow.status });
    }

    // --- USER: SEND MESSAGE ---
    if (action === 'send_message') {
      const caseId = req.body.case_id || req.body.case_code;
      const text = req.body.text || req.body.message;
      const { device_token } = req.body;

      const { data: caseRow } = await supabase
        .from('cases')
        .select('device_token_hash')
        .eq('id', caseId)
        .single();

      if (!caseRow || caseRow.device_token_hash !== hashToken(device_token)) {
        return res.status(403).json({ error: 'Access denied: Unrecognized device.' });
      }

      const { data, error } = await supabase
        .from('case_messages')
        .insert([{ case_id: caseId, sender: 'youth', text }])
        .select()
        .single();

      if (error) return res.status(400).json({ error: error.message });
      return res.status(200).json({ message: data });
    }

    // --- ADMIN ACTIONS (Verified via Vercel Secret Env) ---
    if (action && action.startsWith('admin_')) {
      const serverPass = process.env.ADMIN_PASSWORD;
      if (!serverPass || req.body.admin_password !== serverPass) {
        return res.status(401).json({ error: 'Invalid admin password.' });
      }

      if (action === 'admin_login') {
        return res.status(200).json({ ok: true });
      }

      if (action === 'admin_get_cases') {
        const { data, error } = await supabase
          .from('cases')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ cases: data || [] });
      }

      if (action === 'admin_get_messages') {
        const caseId = req.body.case_id || req.body.case_code;
        const { data, error } = await supabase
          .from('case_messages')
          .select('*')
          .eq('case_id', caseId)
          .order('created_at', { ascending: true });
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ messages: data || [] });
      }

      if (action === 'admin_send_message') {
        const caseId = req.body.case_id || req.body.case_code;
        const text = req.body.text || req.body.message;
        const { data, error } = await supabase
          .from('case_messages')
          .insert([
            {
              case_id: caseId,
              sender: 'officer',
              text,
            },
          ])
          .select()
          .single();
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ message: data });
      }

      if (action === 'admin_update_status') {
        const caseId = req.body.id || req.body.case_id;
        const { error } = await supabase
          .from('cases')
          .update({ status: req.body.status })
          .eq('id', caseId);
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ success: true });
      }
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
}