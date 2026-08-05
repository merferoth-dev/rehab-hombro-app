import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Share } from 'lucide-react';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';

const DISMISS_KEY = 'rehab-install-banner-dismissed';

function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

export default function InstallBanner() {
  const { canInstall, isInstalled, promptInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(true);
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    const alreadyDismissed = localStorage.getItem(DISMISS_KEY) === 'true';
    setDismissed(alreadyDismissed);
    if (isIos() && !window.matchMedia('(display-mode: standalone)').matches) {
      setShowIosHint(true);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, 'true');
    setDismissed(true);
  };

  const visible = !isInstalled && !dismissed && (canInstall || showIosHint);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          className="sticky top-0 z-40 bg-teal-600 text-white px-4 py-3 flex items-center gap-3 text-sm"
        >
          {canInstall ? (
            <>
              <Download size={18} className="shrink-0" />
              <span className="flex-1">Instala la app para acceder más rápido, incluso sin conexión.</span>
              <button
                onClick={async () => {
                  await promptInstall();
                  dismiss();
                }}
                className="font-semibold underline underline-offset-2 shrink-0"
              >
                Instalar
              </button>
            </>
          ) : (
            <>
              <Share size={18} className="shrink-0" />
              <span className="flex-1">
                En iPhone: toca <strong>Compartir</strong> y luego <strong>"Añadir a pantalla de inicio"</strong>.
              </span>
            </>
          )}
          <button onClick={dismiss} aria-label="Cerrar" className="shrink-0">
            <X size={18} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
