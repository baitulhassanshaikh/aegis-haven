import { useEffect, useState, useRef } from 'react';
import { Scale } from 'lucide-react';
import ComplaintModal from '../components/ComplaintModal';

export default function AdminPage() {
  const [isAuth, setIsAuth] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [filter, setFilter] = useState('All');

  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [showComplaint, setShowComplaint] = useState(false);

  const [sosAlert, setSosAlert] = useState(null);
  const dismissedSosRef = useRef(new Set());
  const chatEndRef = useRef(null);

  const getCaseId = (c) => c?.case_code || c?.id || '';
  const getUrgency = (c) => c?.urgency || c?.severity || '';
  const getIssue = (c) => c?.issue_type || c?.category || 'Other';
  const getDescription = (c) => c?.description || c?.summary || '';

  const playAlertBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Browser autoplay restriction ignored safely
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'admin_login',
          admin_password: password.trim(),
        }),
      });
      if (res.ok) {
        setIsAuth(true);
      } else {
        setAuthError('Invalid admin password.');
      }
    } catch {
      setAuthError('Server error. Please try again.');
    }
  };

const fetchCases = async () => {
    const res = await fetch('/api/case', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'admin_get_cases', admin_password: password }),
    });
    const data = await res.json();
    if (res.ok && data.cases) {
      setCases(data.cases);
      if (data.cases.length > 0) {
        setSelectedCase((prev) => prev || data.cases[0]);
      }
    }
  };

  useEffect(() => {
    if (!isAuth) return;
    fetchCases();
    const t = setInterval(fetchCases, 6000);
    return () => clearInterval(t);
  }, [isAuth]);

  // Trigger real-time SOS banner + beep for new HIGH RISK cases
  useEffect(() => {
    if (!isAuth) return;
    const highCase = cases.find((c) => {
      const cId = getCaseId(c);
      return (
        getUrgency(c).toLowerCase().includes('high') &&
        (c.status || 'New') === 'New' &&
        !dismissedSosRef.current.has(cId)
      );
    });

    if (highCase) {
      const cId = getCaseId(highCase);
      if (sosAlert?.id !== cId) {
        setSosAlert({ id: cId, issue: getIssue(highCase) });
        playAlertBeep();
      }
    }
  }, [isAuth, cases]);

  const activeCaseId = getCaseId(selectedCase);

  useEffect(() => {
    if (!isAuth || !activeCaseId) return;

    setMessages([]);

    const loadMessages = async () => {
      const res = await fetch('/api/case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'admin_get_messages',
          admin_password: password,
          case_id: activeCaseId,
          case_code: activeCaseId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.messages) setMessages(data.messages);
    };

    loadMessages();
    const t = setInterval(loadMessages, 3500);
    return () => clearInterval(t);
  }, [isAuth, activeCaseId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const updateStatus = async (caseId, newStatus) => {
    await fetch('/api/case', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'admin_update_status',
        admin_password: password,
        id: caseId,
        case_id: caseId,
        status: newStatus,
      }),
    });
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, status: newStatus } : c))
    );
    if (selectedCase?.id === caseId) {
      setSelectedCase((prev) => ({ ...prev, status: newStatus }));
    }
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeCaseId || sending) return;
    setSending(true);
    const res = await fetch('/api/case', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'admin_send_message',
        admin_password: password,
        case_id: activeCaseId,
        case_code: activeCaseId,
        text: replyText.trim(),
        message: replyText.trim(),
      }),
    });
    const data = await res.json();
    if (res.ok && data.message) {
      setMessages((prev) => [...prev, data.message]);
      setReplyText('');
    }
    setSending(false);
  };

  const dismissSos = (id) => {
    if (id) dismissedSosRef.current.add(id);
    setSosAlert(null);
  };

  const totalCases = cases.length;
  const activeCases = cases.filter((c) => c.status !== 'Resolved').length;
  const inactiveCases = cases.filter((c) => c.status === 'Resolved').length;
  const highRiskCases = cases.filter((c) =>
    getUrgency(c).toLowerCase().includes('high')
  ).length;
  const avgAge = totalCases
    ? (cases.reduce((sum, c) => sum + (Number(c.age) || 0), 0) / totalCases).toFixed(1)
    : 0;

  const issueCounts = cases.reduce((acc, c) => {
    const key = getIssue(c);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const topIssues = Object.entries(issueCounts).sort((a, b) => b[1] - a[1]);

  const exportDatasetCSV = () => {
    const headers = [
      'case_id', 'issue_type', 'urgency', 'status',
      'age', 'city', 'country', 'description', 'created_at',
    ];
    const rows = cases.map((c) =>
      [
        getCaseId(c), getIssue(c), getUrgency(c), c.status || 'New',
        c.age, c.city, c.country, getDescription(c).replace(/"/g, '""'), c.created_at,
      ]
        .map((val) => `"${val ?? ''}"`)
        .join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aegis_scam_dataset_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredCases = cases.filter((c) => {
    if (filter === 'Active') return c.status !== 'Resolved';
    if (filter === 'Resolved') return c.status === 'Resolved';
    return true;
  });

  if (!isAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl"
        >
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Aegis" className="w-9 h-9 rounded-lg" />
            <div>
              <h1 className="text-white font-bold text-lg">Aegis Command Center</h1>
              <p className="text-xs text-slate-400">Restricted Officer Access</p>
            </div>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
            className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-teal-500"
          />
          {authError && <p className="text-xs text-rose-400">{authError}</p>}
          <button
            type="submit"
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-lg text-sm transition cursor-pointer"
          >
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Aegis" className="w-8 h-8 rounded" />
          <div>
            <h1 className="text-lg font-bold tracking-tight">Aegis Command Center</h1>
            <p className="text-xs text-slate-400">Officer Operations & Threat Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportDatasetCSV}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold rounded-lg transition cursor-pointer"
          >
            Export CSV (Data Science)
          </button>
          <button
            onClick={() => setIsAuth(false)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm rounded-lg transition cursor-pointer"
          >
            Lock Panel
          </button>
        </div>
      </header>

      {/* Real-time SOS Alert Banner */}
      {sosAlert && (
        <div className="bg-rose-600 text-white px-6 py-3 flex flex-wrap items-center justify-between gap-3 animate-pulse shadow-lg">
          <div className="flex items-center gap-2 text-sm font-bold">
            <span>URGENT SOS / HIGH-RISK CASE:</span>
            <span className="font-mono bg-white/20 px-2 py-0.5 rounded">{sosAlert.id}</span>
            <span className="font-normal text-rose-100">({sosAlert.issue})</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const match = cases.find((c) => getCaseId(c) === sosAlert.id);
                if (match) setSelectedCase(match);
                dismissSos(sosAlert.id);
              }}
              className="px-3 py-1.5 rounded-lg bg-white text-rose-700 text-xs font-bold hover:bg-rose-50 cursor-pointer"
            >
              Open Live Chat
            </button>
            <button
              type="button"
              onClick={() => dismissSos(sosAlert.id)}
              className="px-2.5 py-1.5 rounded-lg bg-rose-800/60 hover:bg-rose-800 text-xs font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-medium text-slate-500 uppercase">Total Cases</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{totalCases}</p>
            <p className="text-xs text-slate-400 mt-1">Avg Student Age: {avgAge} yrs</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-teal-200 shadow-sm">
            <p className="text-xs font-medium text-teal-600 uppercase">Active Cases</p>
            <p className="text-2xl font-extrabold text-teal-700 mt-1">{activeCases}</p>
            <p className="text-xs text-slate-400 mt-1">New / In Progress</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-medium text-slate-500 uppercase">Inactive / Resolved</p>
            <p className="text-2xl font-extrabold text-slate-700 mt-1">{inactiveCases}</p>
            <p className="text-xs text-slate-400 mt-1">Closed cases</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-sm">
            <p className="text-xs font-medium text-rose-600 uppercase">High Risk Alerts</p>
            <p className="text-2xl font-extrabold text-rose-700 mt-1">{highRiskCases}</p>
            <p className="text-xs text-slate-400 mt-1">Immediate attention</p>
          </div>
        </div>

        {topIssues.length > 0 && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800 mb-3">
              Scam & Threat Patterns (Dataset Overview)
            </h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {topIssues.map(([issue, count]) => {
                const pct = Math.round((count / totalCases) * 100);
                return (
                  <div key={issue} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <span>{issue}</span>
                      <span>{count} ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-teal-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2">
              {['All', 'Active', 'Resolved'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    filter === tab
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {filteredCases.map((c) => {
                const cId = getCaseId(c);
                const isSelected = activeCaseId === cId;
                const isHigh = getUrgency(c).toLowerCase().includes('high');
                return (
                  <div
                    key={cId}
                    onClick={() => setSelectedCase(c)}
                    className={`p-4 rounded-xl bg-white border cursor-pointer transition ${
                      isSelected
                        ? 'border-teal-500 ring-2 ring-teal-500/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-slate-900 text-teal-400 text-xs font-mono font-bold rounded">
                          {cId}
                        </span>
                        {isHigh && (
                          <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-xs font-bold rounded">
                            HIGH RISK
                          </span>
                        )}
                      </div>
                      <select
                        value={c.status || 'New'}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => updateStatus(c.id, e.target.value)}
                        className="text-xs border border-slate-200 rounded-md px-2 py-1 bg-slate-50 font-medium"
                      >
                        <option value="New">New</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                    <p className="font-bold text-slate-900 text-sm mt-2">{getIssue(c)}</p>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{getDescription(c)}</p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-3">
                      <span>{c.name} (Age {c.age})</span>
                      <span>{c.city}, {c.country}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[580px] overflow-hidden">
            <div className="bg-teal-800 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm">
                  {activeCaseId ? `Live Chat • ${activeCaseId}` : 'Select a case to chat'}
                </div>
                <span className="text-[11px] text-teal-200">Secure Server Sync</span>
              </div>

              <button
                type="button"
                disabled={!activeCaseId}
                onClick={() => setShowComplaint(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition disabled:opacity-40 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-teal-200" />
                Legal Complaint PDF
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-[#EFEAE2] space-y-2.5">
              {selectedCase && getDescription(selectedCase) && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-slate-800 shadow-xs space-y-1">
                  <p className="font-bold text-amber-800 uppercase tracking-wide text-[10px]">
                    Incident Details (What Happened)
                  </p>
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {getDescription(selectedCase)}
                  </p>
                </div>
              )}
              {messages.map((m) => {
                const isOfficer = m.sender === 'officer' || m.sender === 'admin';
                return (
                  <div key={m.id} className={`flex ${isOfficer ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[78%] px-3.5 py-2 rounded-xl text-sm shadow-sm ${
                        isOfficer
                          ? 'bg-[#D9FDD3] text-slate-900 rounded-tr-none'
                          : 'bg-white text-slate-900 rounded-tl-none'
                      }`}
                    >
                      {m.image_data && (
                        <img
                          src={m.image_data}
                          alt="Attachment"
                          className="rounded-lg max-h-48 mb-1.5 object-cover"
                        />
                      )}
                      {(m.text || m.message) && (
                        <p className="whitespace-pre-wrap">{m.text || m.message}</p>
                      )}
                      <p className="text-[10px] text-slate-400 text-right mt-1">
                        {new Date(m.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            <form
              onSubmit={sendReply}
              className="p-3 bg-slate-100 border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type officer reply..."
                disabled={!activeCaseId}
                className="flex-1 px-4 py-2.5 rounded-full bg-white border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
              />
              <button
                type="submit"
                disabled={!activeCaseId || sending}
                className="px-5 py-2.5 rounded-full bg-teal-700 hover:bg-teal-600 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </main>

      <ComplaintModal
        isOpen={showComplaint}
        onClose={() => setShowComplaint(false)}
        caseId={activeCaseId}
        adminPassword={password}
        caseData={selectedCase}
        messages={messages}
        isAdmin={true}
      />
    </div>
  );
}