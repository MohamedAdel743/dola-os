import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useDola } from '../../store/useDolaStore';

export const ToastStack: React.FC = () => {
  const { toasts } = useDola();

  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-[120] flex -translate-x-1/2 flex-col items-center gap-2 lg:bottom-6">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="glass-strong flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium text-slate-100"
          >
            {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            {toast.type === 'info' && <Info className="h-4 w-4 text-cyan-400" />}
            {toast.type === 'error' && <AlertTriangle className="h-4 w-4 text-rose-400" />}
            <span>{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
