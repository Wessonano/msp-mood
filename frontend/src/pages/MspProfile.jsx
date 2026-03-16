import { useState, useEffect } from 'react';
import { api } from '../api';

const FIELDS = [
  {
    key: 'strengths',
    label: 'Mes atouts',
    placeholder: "Rigueur, empathie, capacité d'adaptation...",
  },
  {
    key: 'experience',
    label: 'Mon vécu / parcours',
    placeholder:
      'Expériences personnelles et professionnelles pertinentes...',
  },
  {
    key: 'skills',
    label: 'Compétences techniques',
    placeholder: 'Compétences acquises, formations, savoir-faire...',
  },
  {
    key: 'motivation',
    label: 'Ma motivation',
    placeholder:
      'Pourquoi la MSP ? Ce qui me pousse vers ce métier...',
  },
];

export default function MspProfile() {
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const data = await api.getProfile();
      setProfile(data);
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await api.updateProfile(profile);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading)
    return (
      <div className="text-center py-10 text-slate-500">Chargement...</div>
    );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">👤 Mon profil MSP</h2>
      <p className="text-sm text-slate-500">
        Prépare ici tes arguments pour les entretiens et lettres de motivation.
      </p>

      <div className="space-y-4">
        {FIELDS.map(({ key, label, placeholder }) => (
          <div
            key={key}
            className="bg-slate-900 rounded-xl p-4 border border-slate-800"
          >
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {label}
            </label>
            <textarea
              value={profile[key] || ''}
              onChange={(e) =>
                setProfile({ ...profile, [key]: e.target.value })
              }
              placeholder={placeholder}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-600 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
              rows={4}
            />
          </div>
        ))}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium py-3 rounded-xl transition-colors"
      >
        {saving
          ? 'Sauvegarde...'
          : saved
            ? 'Sauvegardé ✓'
            : 'Sauvegarder le profil'}
      </button>
    </div>
  );
}
