import React, { useState, useEffect } from 'react';
import { DEMO_CONFIG } from '../config/demo';
import { Button } from './ui/Button';

interface DemoNotification {
  id: string;
  type: 'zone_alert' | 'report_update' | 'system' | 'success';
  title: string;
  message: string;
  action?: string;
  timestamp: Date;
  duration?: number;
}

interface DemoNotificationSystemProps {
  notifications: DemoNotification[];
  onClose?: (id: string) => void;
}

export const DemoNotificationSystem: React.FC<DemoNotificationSystemProps> = ({
  notifications,
  onClose
}) => {
  const [visibleNotifications, setVisibleNotifications] = useState<DemoNotification[]>([]);

  useEffect(() => {
    setVisibleNotifications(notifications);
    
    // Auto-remove notifications after their duration
    const timers = notifications.map(notification => 
      setTimeout(() => {
        onClose?.(notification.id);
        setVisibleNotifications(prev => 
          prev.filter(n => n.id !== notification.id)
        );
      }, notification.duration || DEMO_CONFIG.TIMING.NOTIFICATION_DURATION)
    );

    return () => timers.forEach(timer => clearTimeout(timer));
  }, [notifications, onClose]);

  const getNotificationIcon = (type: DemoNotification['type']) => {
    switch (type) {
      case 'zone_alert': return '🚨';
      case 'report_update': return '📋';
      case 'success': return '✅';
      case 'system': return 'ℹ️';
      default: return '📱';
    }
  };

  const getNotificationColors = (type: DemoNotification['type']) => {
    switch (type) {
      case 'zone_alert': return 'bg-red-100 border-red-400 text-red-800';
      case 'report_update': return 'bg-blue-100 border-blue-400 text-blue-800';
      case 'success': return 'bg-green-100 border-green-400 text-green-800';
      case 'system': return 'bg-gray-100 border-gray-400 text-gray-800';
      default: return 'bg-blue-100 border-blue-400 text-blue-800';
    }
  };

  if (visibleNotifications.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
      {visibleNotifications.map((notification) => (
        <div
          key={notification.id}
          className={`p-4 rounded-lg border-l-4 shadow-lg animate-slide-in-right ${getNotificationColors(notification.type)}`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <span className="text-2xl" role="img">
                {getNotificationIcon(notification.type)}
              </span>
              <div className="flex-1">
                <h4 className="font-semibold text-sm">{notification.title}</h4>
                <p className="text-sm mt-1 opacity-90">{notification.message}</p>
                {notification.action && (
                  <Button variant="secondary" size="xs" className="mt-2">
                    {notification.action}
                  </Button>
                )}
                <div className="text-xs opacity-70 mt-2">
                  {notification.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
            <button
              onClick={() => onClose?.(notification.id)}
              className="ml-2 text-lg opacity-60 hover:opacity-100 transition-opacity"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

// Hook for managing demo notifications
export const useDemoNotifications = () => {
  const [notifications, setNotifications] = useState<DemoNotification[]>([]);

  const addNotification = (notification: Omit<DemoNotification, 'id' | 'timestamp'>) => {
    const newNotification: DemoNotification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date()
    };
    
    setNotifications(prev => [...prev, newNotification]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Demo-specific notification helpers
  const showZoneAlert = (message: string) => {
    addNotification({
      type: 'zone_alert',
      title: '🚨 Zone Alert',
      message,
      action: 'View Details',
      duration: 8000
    });
  };

  const showReportUpdate = (message: string) => {
    addNotification({
      type: 'report_update',
      title: '📋 Report Update',
      message,
      action: 'View Report'
    });
  };

  const showSuccess = (message: string) => {
    addNotification({
      type: 'success',
      title: '✅ Success',
      message,
      duration: 3000
    });
  };

  const showSystemMessage = (message: string) => {
    addNotification({
      type: 'system',
      title: 'ℹ️ System',
      message,
      duration: 5000
    });
  };

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
    showZoneAlert,
    showReportUpdate,
    showSuccess,
    showSystemMessage
  };
};

export default DemoNotificationSystem;
