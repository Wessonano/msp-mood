import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const STATUS_CONFIG = {
  todo: { label: 'À faire', color: 'text-slate-500', bg: 'bg-slate-700' },
  in_progress: {
    label: 'En cours',
    color: 'text-amber-400',
    bg: 'bg-amber-500/20',
  },
  done: {
    label: 'Fait ✓',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/20',
  },
};

const STATUS_CYCLE = ['todo', 'in_progress', 'done'];

export default function MspChecklist() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    const data = await api.getTasks();
    setTasks(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const cycleStatus = async (task) => {
    const currentIdx = STATUS_CYCLE.indexOf(task.status);
    const nextStatus = STATUS_CYCLE[(currentIdx + 1) % 3];
    await api.updateTask(task.id, { status: nextStatus });
    load();
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await api.createTask({
      title: newTitle.trim(),
      deadline: newDeadline || null,
      category: 'custom',
    });
    setNewTitle('');
    setNewDeadline('');
    setShowForm(false);
    load();
  };

  const removeTask = async (id) => {
    await api.deleteTask(id);
    load();
  };

  if (loading)
    return (
      <div className="text-center py-10 text-slate-500">Chargement...</div>
    );

  const done = tasks.filter((t) => t.status === 'done').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">📋 MSP Prep</h2>
        <div className="flex gap-3">
          <Link
            to="/msp/profile"
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            Profil
          </Link>
          <Link
            to="/msp/timeline"
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            Timeline
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-500 h-full rounded-full transition-all duration-500"
            style={{
              width: `${tasks.length ? (done / tasks.length) * 100 : 0}%`,
            }}
          />
        </div>
        <span className="text-sm text-slate-400">
          {done}/{tasks.length}
        </span>
      </div>

      <div className="space-y-2">
        {tasks.map((task) => {
          const cfg = STATUS_CONFIG[task.status];
          return (
            <div
              key={task.id}
              className="bg-slate-900 rounded-xl p-3 border border-slate-800 flex items-center gap-3"
            >
              <button
                onClick={() => cycleStatus(task)}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium ${cfg.bg} ${cfg.color} transition-colors`}
              >
                {cfg.label}
              </button>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm ${task.status === 'done' ? 'line-through text-slate-600' : 'text-slate-200'}`}
                >
                  {task.title}
                </p>
                {task.deadline && (
                  <p className="text-xs text-amber-400/70 mt-0.5">
                    Échéance :{' '}
                    {new Date(task.deadline + 'T00:00').toLocaleDateString('fr-FR')}
                  </p>
                )}
              </div>
              {!task.is_default && (
                <button
                  onClick={() => removeTask(task.id)}
                  className="text-slate-600 hover:text-red-400 text-sm transition-colors"
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}
      </div>

      {showForm ? (
        <form
          onSubmit={addTask}
          className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Nouvelle démarche..."
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            autoFocus
          />
          <input
            type="date"
            value={newDeadline}
            onChange={(e) => setNewDeadline(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2 rounded-lg transition-colors"
            >
              Ajouter
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 bg-slate-800 text-slate-400 text-sm py-2 rounded-lg hover:bg-slate-700 transition-colors"
            >
              Annuler
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full bg-slate-900 border border-dashed border-slate-700 rounded-xl p-3 text-sm text-slate-500 hover:text-slate-300 hover:border-slate-500 transition-colors"
        >
          + Ajouter une démarche
        </button>
      )}
    </div>
  );
}
