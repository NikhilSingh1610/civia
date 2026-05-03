import React from 'react';
import { getButtonColor } from '../../utils/uiHelpers';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'warning';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const sizeClasses: Record<ButtonSize, string> = {
  xs: 'px-2 py-1 text-xs rounded',
  sm: 'px-3 py-2 text-sm rounded',
  md: 'px-4 py-2 text-base rounded-lg',
  lg: 'px-6 py-3 text-lg rounded-lg',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText = 'Loading...',
  fullWidth = false,
  icon,
  iconPosition = 'left',
  children,
  disabled,
  className = '',
  ...props
}) => {
  const colorClass = getButtonColor(variant);
  const sizeClass = sizeClasses[size];
  const widthClass = fullWidth ? 'w-full' : '';
  const disabledClass = disabled || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';
  
  const baseClass = `inline-flex items-center justify-center font-medium transition-colors ${sizeClass} ${colorClass} ${widthClass} ${disabledClass} ${className}`;

  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={baseClass}
    >
      {icon && iconPosition === 'left' && <span className="mr-2">{icon}</span>}
      {loading ? loadingText : children}
      {icon && iconPosition === 'right' && <span className="ml-2">{icon}</span>}
    </button>
  );
};

export const IconButton: React.FC<
  Omit<ButtonProps, 'size'> & { size?: 'sm' | 'md' | 'lg' }
> = ({ variant = 'secondary', size = 'md', icon, ...props }) => {
  const sizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3',
  };

  const colorClass = getButtonColor(variant);
  const baseClass = `inline-flex items-center justify-center rounded-lg transition-colors ${sizeClasses[size]} ${colorClass}`;

  return (
    <button
      {...props}
      className={baseClass}
    >
      {icon}
    </button>
  );
};
