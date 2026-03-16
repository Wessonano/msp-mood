import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import MoodWidget from '../components/MoodWidget';

const MOOD_EMOJIS = ['', '😢', '😕', '😐', '🙂', '😄'];

export default function Mood() {
  const [moods, setMoods] = useState([]);
  const [todayMood, setTodayMood] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const all = await api.getMoods(30);
    setMoods(all);
    const today = new Date().toISOString().split('T')[0];
    setTodayMood(all.find((m) => m.date === today) || null);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading)
    return (
      <div className="text-center py-10 text-slate-500">Chargement...</div>
    );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">🧠 Mood</h2>
        <Link
          to="/mood/history"
          className="text-sm text-indigo-400 hover:text-indigo-300"
        >
          📈 Graphique
        </Link>
      </div>

      <MoodWidget currentMood={todayMood} onSaved={load} showJournal={true} />

      <div>
        <h3 className="font-semibold text-slate-300 mb-3">Historique récent</h3>
        <div className="space-y-2">
          {moods.map((mood) => (
            <div
              key={mood.id}
              className="bg-slate-900 rounded-xl p-3 border border-slate-800 flex items-start gap-3"
            >
              <span className="text-2xl">{MOOD_EMOJIS[mood.score]}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-slate-500">
                  {new Date(mood.date + 'T00:00').toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </div>
                {mood.journal && (
                  <p className="text-sm text-slate-300 mt-1">{mood.journal}</p>
                )}
              </div>
            </div>
          ))}
          {moods.length === 0 && (
            <p className="text-sm text-slate-600 text-center py-4">
              Aucune entrée encore
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
