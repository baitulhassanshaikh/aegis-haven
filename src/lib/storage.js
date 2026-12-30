const CHAT_KEY = 'aegis_haven_chat_v2';
const REPORTS_KEY = 'aegis_haven_reports_v2';
const VAULT_KEY = 'aegis_haven_vault_v2';

export function loadChat() {
  try {
    const saved = localStorage.getItem(CHAT_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return [
    {
      role: 'assistant',
      text: "Aap bilkul safe aur private jagah par hain. Yahan ki koi bhi baat bahar share nahi hoti. Jo kuch hua hai, aaram se batayein — hum mil kar iska safe hal nikalenge.",
    },
  ];
}

export function saveChat(messages) {
  localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
}

export function clearChat() {
  localStorage.removeItem(CHAT_KEY);
}

export function loadReports() {
  try {
    return JSON.parse(localStorage.getItem(REPORTS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function getReportById(caseId) {
  const clean = (caseId || '').trim().toUpperCase();
  return loadReports().find((r) => r.id === clean) || null;
}

export function addReport(report) {
  const reports = loadReports();
  const caseId = 'AEG-' + Math.floor(1000 + Math.random() * 9000);
  const newReport = {
    id: caseId,
    createdAt: new Date().toISOString(),
    status: 'New',
    ...report,
    messages: [
      {
        sender: 'officer',
        text: `Case ${caseId} open ho gaya hai. Aap yahan mazeed details ya koi bhi baat directly safety officer ko likh sakte hain.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ],
  };
  localStorage.setItem(REPORTS_KEY, JSON.stringify([newReport, ...reports]));
  return newReport;
}

export function addCaseMessage(caseId, sender, text) {
  const cleanText = text.trim();
  if (!cleanText) return null;
  let updatedCase = null;
  const updated = loadReports().map((r) => {
    if (r.id !== caseId) return r;
    const msgs = Array.isArray(r.messages) ? r.messages : [];
    updatedCase = {
      ...r,
      messages: [
        ...msgs,
        {
          sender, // 'youth' | 'officer'
          text: cleanText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };
    return updatedCase;
  });
  localStorage.setItem(REPORTS_KEY, JSON.stringify(updated));
  return updatedCase;
}

export function updateReportStatus(id, status) {
  const updated = loadReports().map((r) => (r.id === id ? { ...r, status } : r));
  localStorage.setItem(REPORTS_KEY, JSON.stringify(updated));
  return updated;
}

export function loadVault() {
  try {
    return JSON.parse(localStorage.getItem(VAULT_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveVault(items) {
  localStorage.setItem(VAULT_KEY, JSON.stringify(items));
}