import { useState } from 'react';
import { Lock, Plus, Trash2, Clock } from 'lucide-react';
import { loadVault, saveVault } from '../lib/storage';

export default function VaultPage() {
  const [items, setItems] = useState(loadVault);
  const [note, setNote] = useState('');

  const addNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    const next = [{ id: Date.now(), text: note.trim(), date: new Date().toLocaleString() }, ...items];
    setItems(next);
    saveVault(next);
    setNote('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 py-10 px-4 pb-24">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-3">
            <Lock className="w-3.5 h-3.5" /> Local-Only Storage
          </div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Private Evidence Vault</h1>
          <p className="text-sm text-slate-600 mt-1">
            Keep dates, usernames, and incident notes locked inside your own device. Nothing is uploaded.
          </p>
        </div>

        <form onSubmit={addNote} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-2.5 mb-6">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Instagram account @xyz demanded money on 30 Dec..."
            className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-teal-400" /> Save Note
          </button>
        </form>

        <div className="space-y-3">
          {items.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-sm text-slate-400">
              No notes saved yet. Add usernames, dates, or links you want to keep as proof.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-800 leading-relaxed">{item.text}</p>
                  <p className="text-[11px] text-slate-400 mt-2 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {item.date}
                  </p>
                </div>
                <button
                  onClick={() => {
                    const next = items.filter((x) => x.id !== item.id);
                    setItems(next);
                    saveVault(next);
                  }}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
                  title="Delete note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}