import { NavLink } from 'react-router-dom';
import { Home, Calendar, BarChart3, Trophy, Settings } from 'lucide-react';
import clsx from '@/utils/clsx';

const items = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/historial', label: 'Historial', icon: Calendar },
  { to: '/estadisticas', label: 'Stats', icon: BarChart3 },
  { to: '/logros', label: 'Logros', icon: Trophy },
  { to: '/ajustes', label: 'Ajustes', icon: Settings }
];

export default function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 bg-white/90 dark:bg-ink-800/90 backdrop-blur-md border-t border-ink-100 dark:border-white/5 pb-[env(safe-area-inset-bottom)]"
      aria-label="Navegación principal"
    >
      <div className="max-w-md mx-auto grid grid-cols-5">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors',
                isActive ? 'text-teal-600 dark:text-teal-300' : 'text-ink-800/50 dark:text-ink-100/40'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={22} strokeWidth={isActive ? 2.4 : 2} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
