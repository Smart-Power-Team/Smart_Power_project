import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Toast: React.FC = () => {
  const { toast } = useApp();
  if (!toast) return null;

  const isError = toast.variant === 'error';
  const isInfo = toast.variant === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-5 z-50 max-w-sm w-full rounded-xl border p-4 flex items-start gap-3 transition-transform"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: isError
          ? 'var(--status-danger)'
          : isInfo
          ? 'var(--status-info)'
          : 'var(--status-success)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {isError ? (
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--status-danger)' }} />
      ) : isInfo ? (
        <Info className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--status-info)' }} />
      ) : (
        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--status-success)' }} />
      )}
      <div className="min-w-0">
        <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
          {toast.title}
        </p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          {toast.message}
        </p>
      </div>
    </div>
  );
};
