import { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Home from '@/pages/Home';
import Routine from '@/pages/Routine';
import History from '@/pages/History';
import Stats from '@/pages/Stats';
import Achievements from '@/pages/Achievements';
import SettingsPage from '@/pages/SettingsPage';
import BottomNav from '@/components/layout/BottomNav';
import InstallBanner from '@/components/layout/InstallBanner';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/hooks/useTheme';
import { useReminders } from '@/hooks/useReminders';

function AnimatedRoutes() {
  const location = useLocation();
  const isRoutine = location.pathname === '/rutina';

  return (
    <>
      {!isRoutine && <InstallBanner />}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={isRoutine ? '' : 'pb-24'}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/rutina" element={<Routine />} />
            <Route path="/historial" element={<History />} />
            <Route path="/estadisticas" element={<Stats />} />
            <Route path="/logros" element={<Achievements />} />
            <Route path="/ajustes" element={<SettingsPage />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      {!isRoutine && <BottomNav />}
    </>
  );
}

export default function App() {
  const initialize = useAppStore((s) => s.initialize);
  const isInitialized = useAppStore((s) => s.isInitialized);

  useTheme();
  useReminders();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-50 dark:bg-ink-900">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className="w-14 h-14 rounded-full bg-teal-600"
        />
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="min-h-screen bg-ink-50 dark:bg-ink-900 text-ink-900 dark:text-ink-50">
        <AnimatedRoutes />
      </div>
    </HashRouter>
  );
}
