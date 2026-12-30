import { useState, useEffect } from 'react';
import {
  X,
  Scale,
  Copy,
  Check,
  Printer,
  Download,
  Loader2,
  RefreshCw,
} from 'lucide-react';

function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function stripArtifacts(text = '') {
  return String(text)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*(\*\s*){3,}$/gm, '')
    .replace(/^\s*(-\s*){3,}$/gm, '')
    .replace(/\*\*([^*\n]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .trim();
}

function formatDraftToHtml(rawText = '') {
  const lines = stripArtifacts(rawText).split(/\r?\n/);
  const parts = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      parts.push('</ul>');
      inList = false;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    const safe = escapeHtml(trimmed);

    if (/^DISCLAIMER:/i.test(trimmed)) {
      closeList();
      parts.push(`<div class="disclaimer">${safe}</div>`);
    } else if (/^SUBJECT:/i.test(trimmed)) {
      closeList();
      parts.push(`<div class="subject">${safe}</div>`);
    } else if (/^\d+\.\s+[A-Z][A-Z0-9\s/&(),:-]{2,}$/.test(trimmed)) {
      closeList();
      parts.push(`<h2 class="section-title">${safe}</h2>`);
    } else if (/^[•*-]\s+/.test(trimmed)) {
      if (!inList) {
        parts.push('<ul>');
        inList = true;
      }
      parts.push(`<li>${escapeHtml(trimmed.replace(/^[•*-]\s+/, ''))}</li>`);
    } else if (/^_{6,}$/.test(trimmed)) {
      closeList();
      parts.push('<div class="sig-line"></div>');
    } else {
      closeList();
      parts.push(`<p>${safe}</p>`);
    }
  }

  closeList();
  return parts.join('\n');
}

export default function ComplaintModal({
  isOpen,
  onClose,
  caseId,
  adminPassword = '',
  caseData = null,
  messages = [],
  isAdmin = false,
}) {
  const [jurisdiction, setJurisdiction] = useState('pakistan');
  const [language, setLanguage] = useState('English');
  const [draft, setDraft] = useState('');
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const country = (caseData?.country || '').toLowerCase();
    setJurisdiction(!country || country.includes('pakistan') ? 'pakistan' : 'global');
    setDraft('');
    setMeta(null);
    setError('');
  }, [isOpen, caseId, caseData?.country]);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = isAdmin
        ? {
            case_id: caseId,
            admin_password: adminPassword,
            jurisdiction,
            language,
          }
        : {
            case_id: caseId,
            jurisdiction,
            language,
            caseData,
            messages: (messages || []).map((m) => ({
              sender: m.sender,
              text: m.text || m.message || '',
              created_at: m.created_at,
              image_data: Boolean(m.image_data),
            })),
          };

      const res = await fetch('/api/complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.complaint) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      setDraft(stripArtifacts(data.complaint));
      setMeta(data.meta || null);
    } catch (err) {
      setError(err.message || 'Could not generate complaint draft. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard copy failed. Please select and copy the text manually.');
    }
  };

  const handleDownloadTxt = () => {
    if (!draft) return;
    const blob = new Blob([draft], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `legal_complaint_${caseId || 'draft'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    if (!draft) return;
    const win = window.open('', '_blank', 'width=850,height=980');
    if (!win) {
      setError('Popup blocked. Please allow popups in your browser to save as PDF.');
      return;
    }

    const isRtl = language === 'Urdu';
    const safeTitle = escapeHtml(`Cybercrime Complaint Draft - ${caseId || 'Case'}`);
    const safeDate = escapeHtml(new Date().toUTCString());
    const safeEvidence = escapeHtml(
      meta
        ? `${meta.evidence_count || 0} chat entries • ${meta.image_count || 0} image attachment(s)`
        : 'See statement below'
    );
    const bodyHtml = formatDraftToHtml(draft);

    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${safeTitle}</title>
  <style>
    @page { size: A4; margin: 18mm; }
    * { box-sizing: border-box; }
    body {
      font-family: Georgia, "Times New Roman", serif;
      color: #0f172a;
      line-height: 1.6;
      font-size: 12px;
      margin: 0;
      padding: 0;
    }
    body.rtl {
      font-family: "Noto Nastaliq Urdu", "Segoe UI", Tahoma, sans-serif;
      line-height: 2;
      text-align: right;
    }
    .header {
      border-bottom: 2px solid #0f766e;
      padding-bottom: 10px;
      margin-bottom: 18px;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .header h1 {
      font-size: 16px;
      letter-spacing: 0.2px;
      margin: 0 0 4px 0;
      color: #0f172a;
    }
    .meta {
      font-size: 10.5px;
      color: #475569;
    }
    .disclaimer {
      background: #f8fafc;
      border-left: 3px solid #64748b;
      padding: 8px 12px;
      font-size: 10.5px;
      color: #334155;
      margin-bottom: 14px;
      font-family: system-ui, -apple-system, sans-serif;
    }
    body.rtl .disclaimer {
      border-left: none;
      border-right: 3px solid #64748b;
    }
    .subject {
      font-weight: 700;
      font-size: 12.5px;
      padding: 8px 10px;
      background: #f0fdfa;
      border: 1px solid #ccfbf1;
      margin: 12px 0 16px 0;
    }
    h2.section-title {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.4px;
      color: #0f766e;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 3px;
      margin: 18px 0 8px 0;
      page-break-after: avoid;
    }
    p { margin: 0 0 7px 0; }
    ul { margin: 4px 0 10px 0; padding-left: 20px; }
    body.rtl ul { padding-left: 0; padding-right: 20px; }
    li { margin-bottom: 4px; }
    .sig-line {
      width: 240px;
      border-bottom: 1px solid #0f172a;
      margin: 28px 0 6px 0;
    }
    .footer {
      margin-top: 26px;
      padding-top: 8px;
      border-top: 1px solid #cbd5e1;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 9.5px;
      color: #64748b;
    }
  </style>
</head>
<body dir="${isRtl ? 'rtl' : 'ltr'}" class="${isRtl ? 'rtl' : 'ltr'}">
  <div class="header">
    <h1>Aegis Haven — Formal Cybercrime Complaint Draft</h1>
    <div class="meta">Reference ID: ${escapeHtml(caseId || 'N/A')} &nbsp;|&nbsp; Prepared: ${safeDate} &nbsp;|&nbsp; Evidence: ${safeEvidence}</div>
  </div>
  ${bodyHtml}
  <div class="footer">
    AI-assisted draft compiled from anonymous report records only (no IP or tracking logs are collected). Review all facts, complete blank identity fields, and confirm the current receiving office before official submission.
  </div>
</body>
</html>`);
    win.document.close();

    setTimeout(() => {
      win.focus();
      win.print();
    }, 250);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center">
              <Scale className="w-4 h-4 text-teal-300" />
            </div>
            <div>
              <h2 className="font-bold text-sm">Legal Complaint Generator</h2>
              <p className="text-[11px] text-slate-400">
                Case ID: <span className="font-mono text-teal-300">{caseId || 'N/A'}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-end gap-3">
          <label className="flex-1 min-w-[200px]">
            <span className="block text-[11px] font-semibold text-slate-600 mb-1">
              Target Authority Format
            </span>
            <select
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-teal-600"
            >
              <option value="pakistan">Pakistan (FIA Cyber Crime / NCCIA)</option>
              <option value="global">Global / International Cyber Police</option>
            </select>
          </label>

          <label className="w-36">
            <span className="block text-[11px] font-semibold text-slate-600 mb-1">
              Draft Language
            </span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-teal-600"
            >
              <option value="English">English</option>
              <option value="Urdu">Urdu</option>
            </select>
          </label>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Drafting...
              </>
            ) : draft ? (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                Regenerate Draft
              </>
            ) : (
              <>
                <Scale className="w-3.5 h-3.5" />
                Generate Complaint Draft
              </>
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          {!draft && !loading && (
            <div className="py-12 text-center space-y-2 text-slate-500">
              <Scale className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-sm font-medium text-slate-700">
                Ready to draft an official complaint application
              </p>
              <p className="text-xs max-w-md mx-auto">
                Click <strong>Generate Complaint Draft</strong> to compile this case summary, chronological chat log, and attachment counts into a clean filing draft.
              </p>
            </div>
          )}

          {loading && !draft && (
            <div className="py-16 text-center space-y-2 text-slate-500">
              <Loader2 className="w-7 h-7 mx-auto animate-spin text-teal-600" />
              <p className="text-xs">Compiling report details and chat evidence...</p>
            </div>
          )}

          {draft && (
            <>
              {meta && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                  <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-medium">
                    {meta.evidence_count} chat message(s) included
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-medium">
                    {meta.image_count} screenshot attachment(s) referenced
                  </span>
                </div>
              )}

              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                dir={language === 'Urdu' ? 'rtl' : 'ltr'}
                rows={16}
                className="w-full p-4 rounded-xl border border-slate-300 bg-white text-slate-900 font-serif text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-teal-600"
              />

              <p className="text-[11px] text-slate-500">
                You can edit this text directly above before printing or downloading. Please fill in blank identity fields and verify the current receiving cybercrime office before official submission.
              </p>
            </>
          )}
        </div>

        {draft && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download .txt
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-teal-300" />
              Print / Save PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
}