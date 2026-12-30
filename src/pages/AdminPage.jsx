import { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabase';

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
  const chatEndRef = useRef(null);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password.trim() === 'aegis2026') {
      setIsAuth(true);
      setAuthError('');
    } else {
      setAuthError('Wrong admin password.');
    }
  };

  // Load all cases
  const fetchCases = async () => {
    const { data, error } = await supabase
      .from('cases')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setCases(data);
      if (!selectedCase && data.length > 0) {
        setSelectedCase(data[0]);
      }
    }
  };

  useEffect(() => {
    if (!isAuth) return;
    fetchCases();

    const channel = supabase
      .channel('admin-cases-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cases' },
        () => fetchCases()
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [isAuth]);

  // Load messages for selected case
  useEffect(() => {
    if (!isAuth || !selectedCase) return;

    const loadMessages = async () => {
      const { data } = await supabase
        .from('case_messages')
        .select('*')
        .eq('case_code', selectedCase.case_code)
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
    };

    loadMessages();

    const msgChannel = supabase
      .channel(`admin-chat-${selectedCase.case_code}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'case_messages',
          filter: `case_code=eq.${selectedCase.case_code}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => supabase.removeChannel(msgChannel);
  }, [isAuth, selectedCase?.case_code]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Update case status
  const updateStatus = async (caseId, newStatus) => {
    await supabase.from('cases').update({ status: newStatus }).eq('id', caseId);
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, status: newStatus } : c))
    );
    if (selectedCase?.id === caseId) {
      setSelectedCase((prev) => ({ ...prev, status: newStatus }));
    }
  };

  // Send officer reply
  const sendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedCase || sending) return;
    setSending(true);
    await supabase.from('case_messages').insert([
      {
        case_code: selectedCase.case_code,
        sender: 'officer',
        message: replyText.trim(),
      },
    ]);
    setReplyText('');
    setSending(false);
  };

  // Analytics calculations
  const totalCases = cases.length;
  const activeCases = cases.filter((c) => c.status !== 'Resolved').length;
  const inactiveCases = cases.filter((c) => c.status === 'Resolved').length;
  const highRiskCases = cases.filter((c) =>
    (c.urgency || '').toLowerCase().includes('high')
  ).length;
  const avgAge = totalCases
    ? (
        cases.reduce((sum, c) => sum + (Number(c.age) || 0), 0) / totalCases
      ).toFixed(1)
    : 0;

  const issueCounts = cases.reduce((acc, c) => {
    const key = c.issue_type || 'Other';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const topIssues = Object.entries(issueCounts).sort((a, b) => b[1] - a[1]);

  // Data Science CSV Export
  const exportDatasetCSV = () => {
    const headers = [
      'case_code',
      'issue_type',
      'urgency',
      'status',
      'age',
      'city',
      'country',
      'description',
      'created_at',
    ];
    const rows = cases.map((c) =>
      [
        c.case_code,
        c.issue_type,
        c.urgency,
        c.status || 'New',
        c.age,
        c.city,
        c.country,
        (c.description || '').replace(/"/g, '""'),
        c.created_at,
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

  // Login Screen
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
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-lg text-sm transition"
          >
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Standalone Admin Topbar */}
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Aegis" className="w-8 h-8 rounded" />
          <div>
            <h1 className="text-lg font-bold tracking-tight">Aegis Command Center</h1>
            <p className="text-xs text-slate-400">
              Officer Operations & Threat Intelligence
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportDatasetCSV}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold rounded-lg transition"
          >
            Export CSV (Data Science)
          </button>
          <button
            onClick={() => setIsAuth(false)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm rounded-lg transition"
          >
            Lock Panel
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {/* KPI Cards */}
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
            <p className="text-xs font-medium text-slate-500 uppercase">
              Inactive / Resolved
            </p>
            <p className="text-2xl font-extrabold text-slate-700 mt-1">{inactiveCases}</p>
            <p className="text-xs text-slate-400 mt-1">Closed cases</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-sm">
            <p className="text-xs font-medium text-rose-600 uppercase">
              High Risk Alerts
            </p>
            <p className="text-2xl font-extrabold text-rose-700 mt-1">{highRiskCases}</p>
            <p className="text-xs text-slate-400 mt-1">Immediate attention</p>
          </div>
        </div>

        {/* Scam & Threat Pattern Breakdown */}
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
                      <span>
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-600 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cases List + Live Chat */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: Cases */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2">
              {['All', 'Active', 'Resolved'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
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
                const isSelected = selectedCase?.id === c.id;
                const isHigh = (c.urgency || '').toLowerCase().includes('high');
                return (
                  <div
                    key={c.id}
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
                          {c.case_code}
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

                    <p className="font-bold text-slate-900 text-sm mt-2">
                      {c.issue_type}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                      {c.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-3">
                      <span>
                        {c.name} (Age {c.age})
                      </span>
                      <span>
                        {c.city}, {c.country}
                      </span>
                    </div>
                  </div>
                );
              })}

              {filteredCases.length === 0 && (
                <div className="p-6 text-center text-sm text-slate-400 bg-white rounded-xl border border-slate-200">
                  No cases in this filter.
                </div>
              )}
            </div>
          </div>

          {/* Right: Live WhatsApp-style Chat */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[580px] overflow-hidden">
            <div className="bg-teal-800 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="font-bold text-sm">
                {selectedCase
                  ? `Live Chat • ${selectedCase.case_code}`
                  : 'Select a case to chat'}
              </div>
              <span className="text-xs text-teal-200">Realtime connected</span>
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-[#EFEAE2] space-y-2.5">
              {messages.map((m) => {
                const isOfficer = m.sender === 'officer';
                return (
                  <div
                    key={m.id}
                    className={`flex ${isOfficer ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[78%] px-3.5 py-2 rounded-xl text-sm shadow-sm ${
                        isOfficer
                          ? 'bg-[#D9FDD3] text-slate-900 rounded-tr-none'
                          : 'bg-white text-slate-900 rounded-tl-none'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.message}</p>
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
                disabled={!selectedCase}
                className="flex-1 px-4 py-2.5 rounded-full bg-white border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
              />
              <button
                type="submit"
                disabled={!selectedCase || sending}
                className="px-5 py-2.5 rounded-full bg-teal-700 hover:bg-teal-600 text-white text-sm font-semibold transition disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}