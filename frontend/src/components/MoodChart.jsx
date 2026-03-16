import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const MOOD_EMOJIS = ['', '😢', '😕', '😐', '🙂', '😄'];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs">
      <p className="text-slate-400">
        {new Date(d.date + 'T00:00').toLocaleDateString('fr-FR')}
      </p>
      <p className="text-lg">{MOOD_EMOJIS[d.score]}</p>
      {d.journal && (
        <p className="text-slate-300 mt-1 max-w-[200px]">{d.journal}</p>
      )}
    </div>
  );
}

export default function MoodChart({ moods }) {
  if (!moods?.length) {
    return (
      <p className="text-sm text-slate-600 text-center py-8">
        Aucune donnée encore
      </p>
    );
  }

  const data = [...moods].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis
          dataKey="date"
          tickFormatter={(d) =>
            new Date(d + 'T00:00').toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: '2-digit',
            })
          }
          stroke="#64748b"
          fontSize={11}
        />
        <YAxis
          domain={[1, 5]}
          ticks={[1, 2, 3, 4, 5]}
          tickFormatter={(v) => MOOD_EMOJIS[v]}
          stroke="#64748b"
          width={30}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="score"
          stroke="#818cf8"
          strokeWidth={2}
          dot={{ fill: '#818cf8', r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
