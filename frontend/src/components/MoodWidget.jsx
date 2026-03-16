import { useState } from 'react';
import { api } from '../api';

const MOODS = [
  { score: 1, emoji: '😢', label: 'Très mal' },
  { score: 2, emoji: '😕', label: 'Pas bien' },
  { score: 3, emoji: '😐', label: 'Neutre' },
  { score: 4, emoji: '🙂', label: 'Bien' },
  { score: 5, emoji: '😄', label: 'Très bien' },
];

export default function MoodWidget({ currentMood, onSaved, showJournal = false }) {
  const [selected, setSelected] = useState(currentMood?.score || null);
  const [journal, setJournal] = useState(currentMood?.journal || '');
  const [saving, setSaving] = useState(false);
  const [showJournalInput, setShowJournalInput] = useState(showJournal);

  const handleSelect = async (score) => {
    setSelected(score);
    setSaving(true);
    await api.postMood({ score, journal });
    setSaving(false);
    if (onSaved) onSaved();
  };

  const handleJournalSave = async () => {
    if (!selected) return;
    setSaving(true);
    await api.postMood({ score: selected, journal });
    setSaving(false);
    if (onSaved) onSaved();
  };

  return (
    <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
      <h3 className="font-semibold text-slate-300 mb-3">
        {currentMood ? 'Humeur du jour ✓' : "Comment ça va aujourd'hui ?"}
      </h3>
      <div className="flex justify-between gap-2">
        {MOODS.map(({ score, emoji, label }) => (
          <button
            key={score}
            onClick={() => handleSelect(score)}
            className={`flex-1 flex flex-col items-center py-2 rounded-xl transition-all ${
              selected === score
                ? 'bg-indigo-500/20 ring-2 ring-indigo-500 scale-105'
                : 'bg-slate-800 hover:bg-slate-700'
            }`}
            title={label}
          >
            <span className="text-2xl">{emoji}</span>
            <span className="text-[10px] text-slate-500 mt-1">{label}</span>
          </button>
        ))}
      </div>

      {(showJournalInput || currentMood) && (
        <div className="mt-3">
          <textarea
            value={journal}
            onChange={(e) => setJournal(e.target.value)}
            placeholder="Notes, pensées du jour..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-slate-200 placeholder-slate-600 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={3}
          />
          <button
            onClick={handleJournalSave}
            disabled={saving || !selected}
            className="mt-2 w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium py-2 rounded-xl transition-colors"
          >
            {saving ? 'Enregistrement...' : 'Sauvegarder'}
          </button>
        </div>
      )}

      {!showJournalInput && !currentMood && selected && (
        <button
          onClick={() => setShowJournalInput(true)}
          className="mt-2 text-xs text-indigo-400 hover:text-indigo-300"
        >
          + Ajouter une note
        </button>
      )}
    </div>
  );
}
