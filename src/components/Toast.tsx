import React, { useEffect, useState } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
}

export default function Toast({ message, type }: ToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger transition on mount
    const showTimer = setTimeout(() => setVisible(true), 10);
    // Start sliding out slightly before unmounting (at 1700ms, since hook removes it at 2000ms)
    const hideTimer = setTimeout(() => setVisible(false), 1700);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const baseClasses = "px-6 py-3 rounded-xl font-extrabold text-base flex items-center gap-2 border bg-white/95 shadow-lg pointer-events-none transition-all duration-300 transform ";
  const typeClasses = type === 'error'
    ? "border-neon-magenta text-neon-magenta shadow-[0_8px_24px_rgba(219,39,119,0.25)]"
    : "border-neon-green text-neon-green shadow-[0_8px_24px_rgba(16,185,129,0.25)]";
  
  const stateClasses = visible
    ? "translate-y-0 opacity-100"
    : "-translate-y-5 opacity-0";

  return (
    <div className={`${baseClasses} ${typeClasses} ${stateClasses}`}>
      <span>{message}</span>
    </div>
  );
}
