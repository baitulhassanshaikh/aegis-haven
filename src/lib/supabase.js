import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Image ko chhota aur fast compress karne ke liye (max 800px)
export function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 800;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function createCase(form) {
  const id = 'AEG-' + Math.floor(1000 + Math.random() * 9000);
  const { data, error } = await supabase
    .from('cases')
    .insert([{ id, ...form, status: 'New' }])
    .select()
    .single();
  if (error) throw error;

  await supabase.from('case_messages').insert([
    {
      case_id: id,
      sender: 'officer',
      text: `Case ${id} open ho gaya hai. Aap yahan mazeed details ya screenshot directly bhej sakte hain.`,
    },
  ]);

  return data;
}

export async function fetchCaseById(caseId) {
  const clean = (caseId || '').trim().toUpperCase();
  const { data, error } = await supabase
    .from('cases')
    .select('*')
    .eq('id', clean)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchAllCases() {
  const { data, error } = await supabase
    .from('cases')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateCaseStatus(caseId, status) {
  const { error } = await supabase.from('cases').update({ status }).eq('id', caseId);
  if (error) throw error;
}

export async function fetchMessages(caseId) {
  const { data, error } = await supabase
    .from('case_messages')
    .select('*')
    .eq('case_id', caseId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function sendCaseMessage(caseId, sender, text, imageData = null) {
  const { error } = await supabase.from('case_messages').insert([
    {
      case_id: caseId,
      sender,
      text: text?.trim() || '',
      image_data: imageData,
    },
  ]);
  if (error) throw error;
}