import { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  FileWarning,
  EyeOff,
  Copy,
  Check,
  CheckCheck,
  Send,
  Search,
  ImagePlus,
  X,
  Clock,
  Trash2,
  Scale,
  Siren,
} from 'lucide-react';
import {
  supabase,
  createCase,
  fetchCaseById,
  fetchMessages,
  sendCaseMessage,
  compressImage,
} from '../lib/supabase';
import ComplaintModal from '../components/ComplaintModal';

const SAVED_CASES_KEY = 'aegis_saved_cases_v1';

function loadSavedCases() {
  try {
    const raw = localStorage.getItem(SAVED_CASES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function ReportPage() {
  const [tab, setTab] = useState('new');
  const [form, setForm] = useState({
    name: '',
    age: '',
    category: 'Blackmail / Threats',
    severity: 'HIGH RISK',
    city: '',
    country: 'Pakistan',
    summary: '',
  });

  const [savedCases, setSavedCases] = useState(loadSavedCases);
  const [activeCase, setActiveCase] = useState(null);
  const [messages, setMessages] = useState([]);
  const [lookupId, setLookupId] = useState(() => loadSavedCases()[0]?.id || '');
  const [lookupError, setLookupError] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [pendingImg, setPendingImg] = useState(null);
  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showComplaint, setShowComplaint] = useState(false);
  const endRef = useRef(null);
  const fileRef = useRef(null);

  // Auto-fill form when opened from Aegis Firewall Extension (#evidence=...)
  useEffect(() => {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#evidence=')) return;

    try {
      const encoded = hash.replace('#evidence=', '');
      const decoded = decodeURIComponent(escape(atob(encoded)));
      const ev = JSON.parse(decoded);

      const catLower = String(ev.category || '').toLowerCase();
      let mappedCategory = 'Blackmail / Threats';
      if (catLower.includes('scam') || catLower.includes('otp') || catLower.includes('financial')) {
        mappedCategory = 'Online Scam / OTP Fraud';
      } else if (catLower.includes('groom') || catLower.includes('meetup') || catLower.includes('manipulation')) {
        mappedCategory = 'Unsafe Meetup / Stranger';
      } else if (catLower.includes('harass') || catLower.includes('bully')) {
        mappedCategory = 'Harassment / Bullying';
      } else if (catLower.includes('photo') || catLower.includes('leak') || catLower.includes('privacy')) {
        mappedCategory = 'Privacy / Photo Leak';
      }

      const mappedSeverity = Number(ev.risk_score) >= 65 ? 'HIGH RISK' : 'CAUTION';

      const summaryText = [
        `[Auto-Captured by Aegis Firewall Extension]`,
        `Platform: ${ev.platform || 'Unknown'}`,
        `Suspect Profile / Account: ${ev.profile_name || 'Not visible'}`,
        `Profile URL: ${ev.profile_url || 'Not available'}`,
        `Chat URL: ${ev.url || 'N/A'}`,
        `Detected At: ${ev.timestamp || new Date().toUTCString()}`,
        `AI Risk Assessment: ${ev.category || 'Suspicious Activity'} (${ev.risk_score || 0}% Risk)`,
        `AI Reason: ${ev.reason || 'Suspicious conversation pattern detected.'}`,
        `Flagged Messages:\n${(ev.messages || []).map((m, i) => `${i + 1}. ${m}`).join('\n')}`,
      ].join('\n\n');

      setTab('new');
      setForm((prev) => ({
        ...prev,
        category: mappedCategory,
        severity: mappedSeverity,
        summary: summaryText,
      }));

      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch {
      // Ignore malformed hash
    }
  }, []);

  const rememberCase = (caseObj) => {
    if (!caseObj?.id) return;
    setLookupId(caseObj.id);
    setSavedCases((prev) => {
      const filtered = prev.filter((c) => c.id !== caseObj.id);
      const updated = [
        {
          id: caseObj.id,
          category: caseObj.category || caseObj.issue_type || 'Incident Report',
          savedAt: new Date().toISOString(),
        },
        ...filtered,
      ].slice(0, 10);
      try {
        localStorage.setItem(SAVED_CASES_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const removeSavedCase = (idToRemove) => {
    setSavedCases((prev) => {
      const updated = prev.filter((c) => c.id !== idToRemove);
      try {
        localStorage.setItem(SAVED_CASES_KEY, JSON.stringify(updated));
      } catch {}
      if (lookupId === idToRemove) {
        setLookupId(updated[0]?.id || '');
      }
      return updated;
    });
  };

  // Live Realtime + 4s Fallback Sync
  useEffect(() => {
    if (!activeCase) return;

    const load = () => fetchMessages(activeCase.id).then(setMessages).catch(() => {});
    load();

    const interval = setInterval(load, 4000);

    const channel = supabase
      .channel(`chat-${activeCase.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'case_messages', filter: `case_id=eq.${activeCase.id}` },
        (payload) => {
          setMessages((prev) => (prev.some((m) => m.id === payload.new.id) ? prev : [...prev, payload.new]));
        }
      )
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [activeCase]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await createCase(form);
      rememberCase(created);
      setActiveCase(created);
      setForm({
        name: '',
        age: '',
        category: 'Blackmail / Threats',
        severity: 'HIGH RISK',
        city: '',
        country: 'Pakistan',
        summary: '',
      });
    } catch (err) {
      alert('Database error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openCaseById = async (idToOpen) => {
    const cleanId = (idToOpen || '').trim().toUpperCase();
    if (!cleanId) return;
    setLookupError('');
    try {
      const found = await fetchCaseById(cleanId);
      if (!found) {
        setLookupError('Case ID not found. Please check the ID (e.g. AEG-1234).');
        return;
      }
      rememberCase(found);
      setActiveCase(found);
    } catch {
      setLookupError('Connection error. Please check your internet and try again.');
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    await openCaseById(lookupId);
  };

  const handlePickImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    setPendingImg(compressed);
    e.target.value = '';
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if ((!chatInput.trim() && !pendingImg) || !activeCase || sending) return;
    setSending(true);
    try {
      await sendCaseMessage(activeCase.id, 'youth', chatInput.trim(), pendingImg);
      setChatInput('');
      setPendingImg(null);
      const fresh = await fetchMessages(activeCase.id);
      setMessages(fresh);
    } catch (err) {
      alert('Could not send message: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleTriggerSOS = async () => {
    if (!activeCase || sending) return;
    setSending(true);
    try {
      await sendCaseMessage(
        activeCase.id,
        'youth',
        `[SOS ALERT] Urgent help requested for Case ${activeCase.id}. Please respond immediately.`
      );
      await supabase
        .from('cases')
        .update({ severity: 'HIGH RISK', status: 'New' })
        .eq('id', activeCase.id);
      const fresh = await fetchMessages(activeCase.id);
      setMessages(fresh);
    } catch (err) {
      alert('Could not send SOS alert: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  // WhatsApp-Style Live Chat View
  if (activeCase) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-100 py-5 px-3 pb-24">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-md overflow-hidden flex flex-col h-[76vh]">
          <div className="bg-teal-700 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-teal-200" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">Safety Officer</span>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-black/25 text-teal-100">
                    {activeCase.id}
                  </span>
                </div>
                <div className="text-[11px] text-teal-100 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live Private Chat • Status: {activeCase.status || 'New'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowComplaint(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900/40 hover:bg-slate-900/60 text-xs font-semibold cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-teal-200" />
                Legal Draft
              </button>
              <button
                type="button"
                onClick={handleTriggerSOS}
                disabled={sending}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold animate-pulse cursor-pointer disabled:opacity-50"
              >
                <Siren className="w-3.5 h-3.5" />
                SOS
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(activeCase.id);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy ID'}
              </button>
              <button
                type="button"
                onClick={() => setActiveCase(null)}
                className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#efeae2]">
            {messages.length === 0 && (
              <div className="text-center text-xs text-slate-500 bg-white/80 rounded-xl px-4 py-2.5 max-w-md mx-auto shadow-xs">
                Your Case ID <span className="font-mono font-bold text-slate-800">{activeCase.id}</span> is saved on this device. Send a message below to chat with a safety officer.
              </div>
            )}
            {messages.map((m) => {
              const isMe = m.sender === 'youth';
              const time = new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              return (
                <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[78%] rounded-xl px-3 py-2 shadow-xs text-sm ${
                      isMe ? 'bg-[#d9fdd3] text-slate-900 rounded-tr-none' : 'bg-white text-slate-900 rounded-tl-none'
                    }`}
                  >
                    {m.image_data && (
                      <a href={m.image_data} target="_blank" rel="noreferrer">
                        <img
                          src={m.image_data}
                          alt="Attachment"
                          className="rounded-lg max-h-60 object-cover mb-1.5 border border-black/10"
                        />
                      </a>
                    )}
                    {m.text && <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>}
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-500">
                      <span>{time}</span>
                      {isMe && <CheckCheck className="w-3.5 h-3.5 text-sky-500" />}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          {pendingImg && (
            <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-center gap-3">
              <img src={pendingImg} alt="Preview" className="w-12 h-12 rounded-lg object-cover border border-slate-300" />
              <span className="text-xs text-slate-600 flex-1">Image ready to send</span>
              <button onClick={() => setPendingImg(null)} className="p-1 text-slate-500 hover:text-rose-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleSendChat} className="p-3 bg-[#f0f2f5] border-t border-slate-200 flex items-center gap-2">
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePickImage} className="hidden" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              title="Send Screenshot / Photo"
              className="p-2.5 rounded-full bg-white text-slate-600 hover:text-teal-700 border border-slate-200 cursor-pointer"
            >
              <ImagePlus className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2.5 text-sm rounded-full border border-slate-300 bg-white focus:outline-none focus:border-teal-600"
            />
            <button
              type="submit"
              disabled={sending || (!chatInput.trim() && !pendingImg)}
              className="p-2.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>

        <ComplaintModal
          isOpen={showComplaint}
          onClose={() => setShowComplaint(false)}
          caseId={activeCase.id}
          caseData={activeCase}
          messages={messages}
          isAdmin={false}
        />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 py-10 px-4 pb-24">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold mb-3">
            <EyeOff className="w-3.5 h-3.5" /> Live Cross-Device Private Chat
          </div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Incident Report</h1>
          <p className="text-sm text-slate-600 mt-1">
            Submit a new report or enter your Case ID to continue chatting live with a safety officer.
          </p>
        </div>

        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setTab('new')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === 'new' ? 'bg-slate-950 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            New Report
          </button>
          <button
            onClick={() => setTab('track')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === 'track' ? 'bg-slate-950 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            <Search className="w-3.5 h-3.5" /> Open Existing Case Chat
            {savedCases.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-teal-500 text-white">
                {savedCases.length}
              </span>
            )}
          </button>
        </div>

        {tab === 'track' ? (
          <div className="space-y-4">
            <form onSubmit={handleLookup} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Enter Your Case ID *</span>
                <input
                  type="text"
                  required
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="e.g. AEG-4821"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm font-mono uppercase rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500"
                />
              </label>
              {lookupError && <p className="text-xs text-rose-600">{lookupError}</p>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
              >
                Open Live Chat
              </button>
            </form>

            {savedCases.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  Your Recent Cases on This Device (1-Click Open)
                </div>
                <div className="space-y-2">
                  {savedCases.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-teal-400 transition"
                    >
                      <button
                        type="button"
                        onClick={() => openCaseById(c.id)}
                        className="flex-1 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-900 text-teal-400">
                            {c.id}
                          </span>
                          <span className="text-xs font-semibold text-slate-800">{c.category}</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSavedCase(c.id)}
                        title="Remove from this device"
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-slate-500 px-1">
              Forgot your Case ID on a new device? Because Aegis Haven is anonymous and does not collect emails or phone numbers, lost IDs cannot be recovered — simply submit a{' '}
              <button type="button" onClick={() => setTab('new')} className="text-teal-700 font-semibold underline cursor-pointer">
                New Report
              </button>
              .
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 shadow-sm space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Name or Nickname *</span>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter your name or nickname" className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Age *</span>
                <input type="number" required min="5" max="99" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="e.g. 15" className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500" />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Issue Type *</span>
                <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white">
                  <option>Blackmail / Threats</option>
                  <option>Online Scam / OTP Fraud</option>
                  <option>Harassment / Bullying</option>
                  <option>Privacy / Photo Leak</option>
                  <option>Unsafe Meetup / Stranger</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Urgency Level *</span>
                <select required value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })} className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white">
                  <option value="HIGH RISK">High Risk (Urgent)</option>
                  <option value="CAUTION">Caution</option>
                </select>
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">City *</span>
                <input type="text" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Hyderabad, Karachi" className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Country *</span>
                <input type="text" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300" />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">What happened? *</span>
              <textarea required rows={4} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Write details safely..." className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300" />
            </label>

            <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50">
              <FileWarning className="w-4 h-4 text-teal-400" />
              {submitting ? 'Creating Case...' : 'Submit & Open Live Officer Chat'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}