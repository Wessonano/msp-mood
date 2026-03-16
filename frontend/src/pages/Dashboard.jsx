import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import MoodWidget from '../components/MoodWidget';
import MoodChart from '../components/MoodChart';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const d = await api.getDashboard();
    setData(d);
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
      <h2 className="text-2xl font-bold">Bonjour 👋</h2>

      <MoodWidget currentMood={data.today_mood} onSaved={load} />

      <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-slate-300">Humeur — 7 jours</h3>
          <Link
            to="/mood/history"
            className="text-xs text-indigo-400 hover:text-indigo-300"
          >
            Voir tout →
          </Link>
        </div>
        <MoodChart moods={data.moods_7d} />
      </div>

      <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-slate-300">Préparation MSP</h3>
          <Link
            to="/msp"
            className="text-xs text-indigo-400 hover:text-indigo-300"
          >
            Voir tout →
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="bg-slate-800 rounded-full h-3 overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${data.tasks_total ? (data.tasks_done / data.tasks_total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
          <span className="text-sm text-slate-400 whitespace-nowrap">
            {data.tasks_done}/{data.tasks_total} faites
          </span>
        </div>
      </div>

      {data.upcoming_deadlines.length > 0 && (
        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-slate-300">
              Prochaines échéances
            </h3>
            <Link
              to="/msp/timeline"
              className="text-xs text-indigo-400 hover:text-indigo-300"
            >
              Timeline →
            </Link>
          </div>
          <div className="space-y-2">
            {data.upcoming_deadlines.map((task) => (
              <div
                key={task.id}
                className="flex justify-between items-center text-sm"
              >
                <span className="text-slate-300 truncate mr-2">
                  {task.title}
                </span>
                <span className="text-amber-400 whitespace-nowrap text-xs">
                  {new Date(task.deadline + 'T00:00').toLocaleDateString('fr-FR')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
