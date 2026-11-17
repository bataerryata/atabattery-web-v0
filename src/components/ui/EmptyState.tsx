import React from 'react';
import { PackageSearch } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  icon?: React.ComponentType<{ className?: string }>;
  testId?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  icon: Icon = PackageSearch,
  testId,
}) => (
  <div
    data-testid={testId}
    className="ata-card rounded-xl p-8 sm:p-12 text-center space-y-4"
  >
    <Icon className="h-10 w-10 text-[#8294A6] mx-auto" aria-hidden="true" />
    <h2 className="text-base sm:text-lg font-bold text-[#F2F6F8]">{title}</h2>
    <p className="text-xs sm:text-sm text-[#8294A6] max-w-md mx-auto leading-relaxed">{description}</p>
    {(actionLabel || secondaryActionLabel) && (
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {actionLabel && onAction && (
          <Button variant="primary" size="md" onClick={onAction}>
            {actionLabel}
          </Button>
        )}
        {secondaryActionLabel && onSecondaryAction && (
          <Button variant="secondary" size="md" onClick={onSecondaryAction}>
            {secondaryActionLabel}
          </Button>
        )}
      </div>
    )}
  </div>
);
