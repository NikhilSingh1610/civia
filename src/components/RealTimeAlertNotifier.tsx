import React, { useState, useEffect } from 'react';
import { useUrgentAlerts } from '../hooks/useRealTimeAlerts';

export const RealTimeAlertNotifier: React.FC = () => {
  const { urgentAlerts, hasNewUrgent, markUrgentAsRead } = useUrgentAlerts();
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    if (hasNewUrgent) {
      setShowNotification(true);
      // Auto-hide after 10 seconds
      const timer = setTimeout(() => {
        setShowNotification(false);
        markUrgentAsRead();
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [hasNewUrgent, markUrgentAsRead]);

  const handleDismiss = () => {
    setShowNotification(false);
    markUrgentAsRead();
  };

  if (!showNotification || urgentAlerts.length === 0) {
    return null;
  }

  const latestAlert = urgentAlerts[0];

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm">
      <div className="bg-red-500 text-white rounded-lg shadow-xl border-l-4 border-red-700 p-4 animate-slide-in-right">
        <div className="flex justify-between items-start">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-red-700 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-bold">🚨 Urgent Alert</h4>
              <p className="text-sm font-medium mt-1">{latestAlert.type}</p>
              <p className="text-xs text-red-100 mt-1 line-clamp-2">
                {latestAlert.description}
              </p>
              {latestAlert.location && (
                <p className="text-xs text-red-200 mt-1">
                  📍 {latestAlert.location}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 ml-2 text-red-200 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
        
        {urgentAlerts.length > 1 && (
          <div className="mt-3 text-xs text-red-200">
            +{urgentAlerts.length - 1} more urgent alert{urgentAlerts.length - 1 > 1 ? 's' : ''}
          </div>
        )}
        
        <div className="mt-3 flex space-x-2">
          <button
            onClick={() => window.location.href = '/alerts'}
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
          >
            View Details
          </button>
          <button
            onClick={handleDismiss}
            className="bg-red-700 hover:bg-red-800 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};

// Add custom animation
const styles = `
@keyframes slide-in-right {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.animate-slide-in-right {
  animation: slide-in-right 0.3s ease-out;
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}
