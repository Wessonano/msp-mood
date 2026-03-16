import { useState, useEffect } from 'react';
import { api } from '../api';

export default function MspTimeline() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await api.getTasks();
      setTasks(data);
      setLoading(false);
    })();
  }, []);

  if (loading)
    return (
      <div className="text-center py-10 text-slate-500">Chargement...</div>
    );

  const withDeadline = tasks
    .filter((t) => t.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const withoutDeadline = tasks.filter((t) => !t.deadline);

  const isOverdue = (deadline) =>
    new Date(deadline + 'T23:59') < new Date();

  const isSoon = (deadline) => {
    const d = new Date(deadline + 'T00:00');
    const now = new Date();
    const diff = (d - now) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 14;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">📅 Timeline</h2>

      {withDeadline.length > 0 ? (
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-700" />
          <div className="space-y-4">
            {withDeadline.map((task) => (
              <div key={task.id} className="relative pl-10">
                <div
                  className={`absolute left-2.5 top-3 w-3 h-3 rounded-full border-2 ${
                    task.status === 'done'
                      ? 'bg-emerald-500 border-emerald-500'
                      : isOverdue(task.deadline)
                        ? 'bg-red-500 border-red-500'
                        : isSoon(task.deadline)
                          ? 'bg-amber-500 border-amber-500'
                          : 'bg-slate-700 border-slate-500'
                  }`}
                />
                <div className="bg-slate-900 rounded-xl p-3 border border-slate-800">
                  <p
                    className={`text-sm ${task.status === 'done' ? 'line-through text-slate-600' : 'text-slate-200'}`}
                  >
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xs ${
                        isOverdue(task.deadline)
                          ? 'text-red-400'
                          : isSoon(task.deadline)
                            ? 'text-amber-400'
                            : 'text-slate-500'
                      }`}
                    >
                      {new Date(task.deadline + 'T00:00').toLocaleDateString(
                        'fr-FR',
                        {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        }
                      )}
                    </span>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded ${
                        task.status === 'done'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : task.status === 'in_progress'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-slate-700 text-slate-500'
                      }`}
                    >
                      {task.status === 'done'
                        ? 'Fait'
                        : task.status === 'in_progress'
                          ? 'En cours'
                          : 'À faire'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-600 text-center py-4">
          Aucune échéance définie
        </p>
      )}

      {withoutDeadline.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-500 mb-3">
            Sans échéance
          </h3>
          <div className="space-y-2">
            {withoutDeadline.map((task) => (
              <div
                key={task.id}
                className="bg-slate-900 rounded-xl p-3 border border-slate-800"
              >
                <p
                  className={`text-sm ${task.status === 'done' ? 'line-through text-slate-600' : 'text-slate-200'}`}
                >
                  {task.title}
                </p>
                <span
                  className={`text-xs px-1.5 py-0.5 rounded mt-1 inline-block ${
                    task.status === 'done'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : task.status === 'in_progress'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-slate-700 text-slate-500'
                  }`}
                >
                  {task.status === 'done'
                    ? 'Fait'
                    : task.status === 'in_progress'
                      ? 'En cours'
                      : 'À faire'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
