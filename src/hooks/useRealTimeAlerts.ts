import { useState, useEffect, useCallback } from 'react';
import { reportService, type Report } from '../utils/aws';

interface UseRealTimeAlertsOptions {
  status?: Report['status'];
  urgency?: Report['urgency'];
  userLocation?: {
    lat: number;
    lng: number;
    radiusKm: number;
  };
  autoRefresh?: boolean;
}

interface UseRealTimeAlertsReturn {
  alerts: Report[];
  loading: boolean;
  error: string | null;
  refreshAlerts: () => void;
  urgentAlerts: Report[];
  unreadCount: number;
}

export const useRealTimeAlerts = (options: UseRealTimeAlertsOptions = {}): UseRealTimeAlertsReturn => {
  const [alerts, setAlerts] = useState<Report[]>([]);
  const [urgentAlerts, setUrgentAlerts] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // Manual refresh function
  const refreshAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedAlerts = await reportService.getReports();
      setAlerts(fetchedAlerts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch alerts');
    } finally {
      setLoading(false);
    }
  }, []);

  // Set up real-time listeners
  useEffect(() => {
    setLoading(true);
    setError(null);

    // Main alerts subscription
    const unsubscribeAlerts = reportService.subscribeToReports(
      (updatedAlerts) => {
        setAlerts(updatedAlerts);
        setLoading(false);
        
        // Calculate unread count (assuming new alerts in last 5 minutes are "unread")
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        const recentAlerts = updatedAlerts.filter(alert => 
          alert.timestamp > fiveMinutesAgo && 
          (alert.status === 'open' || alert.status === 'in-progress')
        );
        setUnreadCount(recentAlerts.length);
      },
      {
        status: options.status,
        urgency: options.urgency
      }
    );

    // Urgent alerts subscription (for notifications)
    const unsubscribeUrgent = reportService.subscribeToUrgentAlerts(
      (urgentUpdates) => {
        setUrgentAlerts(urgentUpdates);
        
        // Show browser notification for new urgent alerts
        if (urgentUpdates.length > 0 && 'Notification' in window) {
          const latestAlert = urgentUpdates[0];
          const isVeryRecent = new Date().getTime() - latestAlert.timestamp.getTime() < 60000; // 1 minute
          
          if (isVeryRecent && Notification.permission === 'granted') {
            new Notification('🚨 Urgent Alert - Civia', {
              body: `${latestAlert.type}: ${latestAlert.description.substring(0, 100)}...`,
              icon: '/favicon.ico',
              tag: 'urgent-alert'
            });
          }
        }
      }
    );

    // Location-based alerts if user location is provided
    let unsubscribeLocation: (() => void) | undefined;
    if (options.userLocation) {
      unsubscribeLocation = reportService.subscribeToLocationBasedAlerts(
        options.userLocation.lat,
        options.userLocation.lng,
        options.userLocation.radiusKm,
        (locationAlerts) => {
          // Could set separate state for location-based alerts if needed
          console.log('Location-based alerts:', locationAlerts);
        }
      );
    }

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Cleanup function
    return () => {
      unsubscribeAlerts();
      unsubscribeUrgent();
      if (unsubscribeLocation) {
        unsubscribeLocation();
      }
    };
  }, [options.status, options.urgency, options.userLocation?.lat, options.userLocation?.lng, options.userLocation?.radiusKm]);

  // Auto-refresh fallback (in case real-time fails)
  useEffect(() => {
    if (options.autoRefresh) {
      const interval = setInterval(refreshAlerts, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [options.autoRefresh, refreshAlerts]);

  return {
    alerts,
    loading,
    error,
    refreshAlerts,
    urgentAlerts,
    unreadCount
  };
};

// Hook specifically for urgent alerts with sound notifications
export const useUrgentAlerts = () => {
  const [urgentAlerts, setUrgentAlerts] = useState<Report[]>([]);
  const [hasNewUrgent, setHasNewUrgent] = useState(false);

  useEffect(() => {
    const unsubscribe = reportService.subscribeToUrgentAlerts((alerts) => {
      const previousCount = urgentAlerts.length;
      setUrgentAlerts(alerts);
      
      // Check if there are new urgent alerts
      if (alerts.length > previousCount) {
        setHasNewUrgent(true);
        
        // Play notification sound (if available)
        try {
          const audio = new Audio('/notification-sound.mp3');
          audio.play().catch(() => {
            // Fallback - just log if audio fails
            console.log('🚨 New urgent alert received');
          });
        } catch (e) {
          console.log('🚨 New urgent alert received');
        }
        
        // Auto-clear the "new" flag after 10 seconds
        setTimeout(() => setHasNewUrgent(false), 10000);
      }
    });

    return unsubscribe;
  }, [urgentAlerts.length]);

  const markUrgentAsRead = useCallback(() => {
    setHasNewUrgent(false);
  }, []);

  return {
    urgentAlerts,
    hasNewUrgent,
    markUrgentAsRead
  };
};
