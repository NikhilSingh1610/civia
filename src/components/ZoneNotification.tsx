import React, { useState, useEffect, useRef } from 'react';
import type { ZoneLevel } from './ZoneAlertSystem';
import { Icon } from './ui/Icon';

interface ZoneNotificationProps {
  level: ZoneLevel;
  message: string;
  count: number;
  onDismiss: () => void;
  autoHide?: boolean;
  duration?: number;
}

export const ZoneNotification: React.FC<ZoneNotificationProps> = ({
  level,
  message,
  count,
  onDismiss,
  autoHide = true,
  duration = 8000
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Play alert sound for high priority zones
    if (level === 'critical' || level === 'red') {
      // Create a beep sound using Web Audio API
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = level === 'critical' ? 1000 : 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
      } catch (error) {
        console.log('Audio not supported');
      }
    }

    // Auto-hide timer
    if (autoHide && level !== 'critical') {
      timeoutRef.current = setTimeout(() => {
        handleDismiss();
      }, duration);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [level, autoHide, duration]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      onDismiss();
    }, 300);
  };

  const getNotificationStyles = (level: ZoneLevel) => {
    switch (level) {
      case 'critical':
        return {
          container: 'bg-gradient-to-r from-red-900 to-red-800 text-white border-red-900 shadow-2xl',
          icon: '🚨',
          glow: 'shadow-red-500/50'
        };
      case 'red':
        return {
          container: 'bg-gradient-to-r from-red-600 to-red-500 text-white border-red-600 shadow-xl',
          icon: '🔴',
          glow: 'shadow-red-400/40'
        };
      case 'yellow':
        return {
          container: 'bg-gradient-to-r from-yellow-500 to-yellow-400 text-yellow-900 border-yellow-500 shadow-lg',
          icon: '🟡',
          glow: 'shadow-yellow-400/30'
        };
      case 'green':
      default:
        return {
          container: 'bg-gradient-to-r from-green-500 to-green-400 text-green-900 border-green-500 shadow-md',
          icon: '🟢',
          glow: 'shadow-green-400/30'
        };
    }
  };

  if (!isVisible) return null;

  const styles = getNotificationStyles(level);
  const shouldAnimate = level === 'critical';

  return (
    <div 
      className={`
        fixed top-4 right-4 z-50 max-w-sm w-full mx-4 
        ${styles.container} ${styles.glow}
        border-2 rounded-lg p-4 
        transform transition-all duration-300 ease-out
        ${isExiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'}
        ${shouldAnimate ? 'animate-pulse' : ''}
      `}
      role="alert"
      aria-live="assertive"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-xl">{styles.icon}</span>
          <span className="font-bold text-sm">
            {level.toUpperCase()} ZONE ALERT
          </span>
        </div>
        
        {/* Dismiss button (not for critical alerts) */}
        {level !== 'critical' && (
          <button
            onClick={handleDismiss}
            className="text-current opacity-70 hover:opacity-100 transition-opacity"
            aria-label="Dismiss notification"
          >
            <Icon name="close" size="sm" />
          </button>
        )}
      </div>

      {/* Message */}
      <p className="text-sm font-medium mb-2">{message}</p>
      
      {/* Count */}
      {count > 0 && (
        <p className="text-xs opacity-90 mb-3">
          {count} active incident{count !== 1 ? 's' : ''} in your area
        </p>
      )}

      {/* Actions for critical alerts */}
      {level === 'critical' && (
        <div className="flex space-x-2">
          <button
            onClick={() => window.open('tel:112')}
            className="flex-1 bg-white text-red-900 px-3 py-2 rounded-md text-xs font-bold hover:bg-red-50 transition-colors"
          >
            🚨 CALL 112
          </button>
          <button
            onClick={handleDismiss}
            className="px-3 py-2 bg-red-800 text-white rounded-md text-xs font-medium hover:bg-red-700 transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Progress bar for auto-hide */}
      {autoHide && level !== 'critical' && (
        <div className="mt-2 h-1 bg-black bg-opacity-20 rounded-full overflow-hidden">
          <div 
            className="h-full bg-current opacity-60 rounded-full animate-[shrink_8s_linear_forwards]"
            style={{
              animation: `shrink ${duration}ms linear forwards`
            }}
          />
        </div>
      )}
    </div>
  );
};

// Container for managing multiple notifications
export const ZoneNotificationManager: React.FC = () => {
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    level: ZoneLevel;
    message: string;
    count: number;
    timestamp: Date;
  }>>([]);

  const addNotification = (level: ZoneLevel, message: string, count: number) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, level, message, count, timestamp: new Date() }]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Expose addNotification globally for other components to use
  useEffect(() => {
    (window as any).addZoneNotification = addNotification;
    return () => {
      delete (window as any).addZoneNotification;
    };
  }, []);

  return (
    <div className="fixed top-0 right-0 z-50 p-4 space-y-2 pointer-events-none">
      {notifications.map((notification) => (
        <div key={notification.id} className="pointer-events-auto">
          <ZoneNotification
            level={notification.level}
            message={notification.message}
            count={notification.count}
            onDismiss={() => removeNotification(notification.id)}
          />
        </div>
      ))}
    </div>
  );
};

// Custom CSS for the shrink animation
const styles = `
  @keyframes shrink {
    from { transform: scaleX(1); }
    to { transform: scaleX(0); }
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}
