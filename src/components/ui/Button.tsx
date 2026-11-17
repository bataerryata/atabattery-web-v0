import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'gold' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] font-bold shadow-[0_0_20px_rgba(0,210,248,0.22)]',
  secondary:
    'bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] font-semibold',
  gold:
    'bg-[#D4AF37] hover:bg-[#E0BE52] text-[#001325] font-bold',
  ghost:
    'bg-transparent hover:bg-[#0D1B2A] text-[#C4C6CD] hover:text-[#F2F6F8] font-medium',
  danger:
    'bg-[#07111D] border border-[#202D3A] hover:border-[#ffb4ab] text-[#ffb4ab] font-semibold',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs',
  md: 'min-h-[42px] px-4 py-2 text-xs sm:text-sm',
  lg: 'min-h-[44px] px-6 py-3 text-sm',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-md whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {isLoading ? (
        <span className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
};
