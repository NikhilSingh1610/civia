/**
 * Color and styling utilities for alerts and status indicators
 */

import type { Report } from './aws';

export const URGENCY_COLORS = {
  high: 'bg-red-100 text-red-800 border-red-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  low: 'bg-green-100 text-green-800 border-green-200',
  default: 'bg-gray-100 text-gray-800 border-gray-200',
} as const;

export const STATUS_COLORS = {
  open: 'bg-blue-100 text-blue-800',
  'in-progress': 'bg-orange-100 text-orange-800',
  resolved: 'bg-green-100 text-green-800',
  default: 'bg-gray-100 text-gray-800',
} as const;

export const ZONE_COLORS = {
  green: 'bg-green-50 border-green-200 text-green-800',
  yellow: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  red: 'bg-red-50 border-red-200 text-red-800',
  critical: 'bg-red-100 border-red-400 text-red-900',
} as const;

export const getUrgencyColor = (urgency: Report['urgency'] | undefined): string => {
  if (!urgency || !(urgency in URGENCY_COLORS)) {
    return URGENCY_COLORS.default;
  }
  return URGENCY_COLORS[urgency];
};

export const getStatusColor = (status: Report['status'] | undefined): string => {
  if (!status || !(status in STATUS_COLORS)) {
    return STATUS_COLORS.default;
  }
  return STATUS_COLORS[status];
};

export const getZoneColor = (zone: keyof typeof ZONE_COLORS): string => {
  return ZONE_COLORS[zone] || ZONE_COLORS.green;
};

export const getButtonColor = (variant: 'primary' | 'secondary' | 'danger' | 'success' | 'warning'): string => {
  const colors = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-500 hover:bg-gray-600 text-white',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    success: 'bg-green-500 hover:bg-green-600 text-white',
    warning: 'bg-orange-500 hover:bg-orange-600 text-white',
  };
  return colors[variant];
};
