import React from 'react';

export interface BadgeProps {
  variant?: 'urgency' | 'status' | 'custom';
  color: string;
  label: string | React.ReactNode;
  size?: 'xs' | 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
}

const sizeClasses = {
  xs: 'px-2 py-1 text-xs',
  sm: 'px-2.5 py-1.5 text-sm',
  md: 'px-3 py-2 text-base',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'custom',
  color,
  label,
  size = 'sm',
  icon,
  className = '',
}) => {
  const baseClasses = `inline-flex items-center rounded-full font-medium transition-colors ${sizeClasses[size]}`;
  const borderClass = variant === 'urgency' || variant === 'status' ? 'border' : '';

  return (
    <span className={`${baseClasses} ${color} ${borderClass} ${className}`}>
      {icon && <span className="mr-1 flex-shrink-0">{icon}</span>}
      {label}
    </span>
  );
};

export interface UrgencyBadgeProps {
  urgency: 'high' | 'medium' | 'low';
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const UrgencyBadge: React.FC<UrgencyBadgeProps> = ({ urgency, size = 'sm', className = '' }) => {
  const colorMap = {
    high: 'bg-red-100 text-red-800 border-red-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-green-100 text-green-800 border-green-200',
  };

  return (
    <Badge
      variant="urgency"
      color={colorMap[urgency]}
      label={urgency.toUpperCase()}
      size={size}
      className={className}
    />
  );
};

export interface StatusBadgeProps {
  status: 'open' | 'in-progress' | 'resolved';
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm', className = '' }) => {
  const colorMap = {
    open: 'bg-blue-100 text-blue-800',
    'in-progress': 'bg-orange-100 text-orange-800',
    resolved: 'bg-green-100 text-green-800',
  };

  const labelMap = {
    open: 'Open',
    'in-progress': 'In Progress',
    resolved: 'Resolved',
  };

  return (
    <Badge
      variant="status"
      color={colorMap[status]}
      label={labelMap[status]}
      size={size}
      className={className}
    />
  );
};

export interface VoteBadgeProps {
  votes: number;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const VoteBadge: React.FC<VoteBadgeProps> = ({ votes, size = 'sm', className = '' }) => {
  return (
    <Badge
      color="bg-blue-50 text-blue-800 border border-blue-100"
      label={
        <>
          <span className="mr-1">👍</span>
          {votes}
        </>
      }
      size={size}
      className={className}
    />
  );
};
