import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'نیازمند بررسی یا اتصال تکمیلی',
  message,
  onRetry,
  retryLabel = 'تلاش مجدد',
}) => (
  <div
    role="alert"
    className="p-5 rounded-xl bg-[#001325] border border-[#ffb4ab]/45 space-y-3 text-xs"
  >
    <div className="flex items-center gap-2 font-bold text-[#ffb4ab]">
      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{title}</span>
    </div>
    <p className="text-[#C4C6CD] leading-relaxed">{message}</p>
    {onRetry && (
      <Button variant="secondary" size="sm" onClick={onRetry}>
        {retryLabel}
      </Button>
    )}
  </div>
);
