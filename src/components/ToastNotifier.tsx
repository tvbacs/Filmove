'use client';

import React from 'react';
import { useUser } from '@/context/UserContext';
import { Sparkles } from 'lucide-react';

export const ToastNotifier: React.FC = () => {
  const { toastMessage } = useUser();

  if (!toastMessage) return null;

  return (
    <div className="toast-notification">
      <Sparkles size={18} color="#f59e0b" />
      <span>{toastMessage}</span>
    </div>
  );
};
