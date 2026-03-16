import { NavLink, Outlet } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/mood', label: 'Mood', icon: '🧠' },
  { to: '/msp', label: 'MSP Prep', icon: '📋' },
];

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur border-b border-slate-800 px-4 py-3">
        <h1 className="text-lg font-bold text-center">
          <span className="text-indigo-400">MSP</span> Mood+
        </h1>
      </header>

      <main className="pb-20 px-4 py-4 max-w-2xl mx-auto">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur border-t border-slate-800 z-50">
        <div className="flex justify-around max-w-2xl mx-auto">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center py-2 px-4 text-xs transition-colors ${
                  isActive
                    ? 'text-indigo-400'
                    : 'text-slate-500 hover:text-slate-300'
                }`
              }
            >
              <span className="text-xl mb-0.5">{icon}</span>
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
