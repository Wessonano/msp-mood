import { useState, useEffect } from 'react';
import { api } from '../api';
import MoodChart from '../components/MoodChart';

export default function MoodHistory() {
  const [moods, setMoods] = useState([]);
  const [period, setPeriod] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await api.getMoods(period === 0 ? 'all' : period);
      setMoods(data);
      setLoading(false);
    })();
  }, [period]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">📈 Évolution</h2>

      <div className="flex gap-2">
        {[
          { label: '7j', value: 7 },
          { label: '30j', value: 30 },
          { label: 'Tout', value: 0 },
        ].map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              period === p.value
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
        {loading ? (
          <div className="text-center py-10 text-slate-500">Chargement...</div>
        ) : (
          <MoodChart moods={moods} />
        )}
      </div>

      <div className="text-sm text-slate-500 text-center">
        {moods.length} entrée{moods.length !== 1 ? 's' : ''} sur la période
      </div>
    </div>
  );
}
