import React, { useState, useEffect, useCallback } from 'react';
import { reportService, type Report } from '../utils/aws';

// Zone definitions based on urgency and severity
export type ZoneLevel = 'green' | 'yellow' | 'red' | 'critical';

interface ZoneAlert {
  level: ZoneLevel;
  count: number;
  reports: Report[];
  description: string;
  actions: string[];
}

interface ZoneAlertSystemProps {
  userLocation?: { lat: number; lng: number };
  radius?: number; // in kilometers
  className?: string;
}

export const ZoneAlertSystem: React.FC<ZoneAlertSystemProps> = ({ 
  userLocation, 
  radius = 5,
  className = "" 
}) => {
  const [zoneStatus, setZoneStatus] = useState<ZoneAlert>({
    level: 'green',
    count: 0,
    reports: [],
    description: 'All clear in your area',
    actions: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Calculate zone level based on reports
  const calculateZoneLevel = useCallback((reports: Report[]): ZoneAlert => {
    if (reports.length === 0) {
      return {
        level: 'green',
        count: 0,
        reports: [],
        description: 'All clear in your area',
        actions: ['Stay vigilant', 'Report any suspicious activity']
      };
    }

    const highUrgency = reports.filter(r => r.urgency === 'high' && r.status !== 'resolved');
    const mediumUrgency = reports.filter(r => r.urgency === 'medium' && r.status !== 'resolved');
    const totalActive = reports.filter(r => r.status !== 'resolved');

    // Critical Zone (Red+) - Multiple high urgency or severe incidents
    if (highUrgency.length >= 3 || 
        (highUrgency.length >= 1 && mediumUrgency.length >= 3)) {
      return {
        level: 'critical',
        count: totalActive.length,
        reports: totalActive,
        description: 'CRITICAL DANGER ZONE - Multiple severe incidents reported',
        actions: [
          'AVOID this area immediately',
          'Follow evacuation instructions',
          'Contact emergency services: 112',
          'Stay indoors if already in area',
          'Monitor official emergency channels'
        ]
      };
    }

    // Red Zone - High urgency incidents
    if (highUrgency.length >= 1 || totalActive.length >= 5) {
      return {
        level: 'red',
        count: totalActive.length,
        reports: totalActive,
        description: 'HIGH DANGER ZONE - Serious incidents in progress',
        actions: [
          'Avoid this area if possible',
          'Exercise extreme caution',
          'Keep emergency contacts ready',
          'Stay updated with local authorities',
          'Have evacuation plan ready'
        ]
      };
    }

    // Yellow Zone - Medium urgency or multiple incidents
    if (mediumUrgency.length >= 1 || totalActive.length >= 2) {
      return {
        level: 'yellow',
        count: totalActive.length,
        reports: totalActive,
        description: 'CAUTION ZONE - Incidents reported in area',
        actions: [
          'Exercise increased caution',
          'Stay aware of surroundings',
          'Keep phone charged',
          'Inform family of your location',
          'Monitor situation updates'
        ]
      };
    }

    // Green Zone - Low risk
    return {
      level: 'green',
      count: totalActive.length,
      reports: totalActive,
      description: 'Safe area with minor incidents',
      actions: ['Stay vigilant', 'Report any new incidents']
    };
  }, []);

  // Real-time subscription to location-based alerts
  useEffect(() => {
    if (!userLocation) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    
    const unsubscribe = reportService.subscribeToLocationBasedAlerts(
      userLocation.lat,
      userLocation.lng,
      radius,
      (reports) => {
        const zoneAlert = calculateZoneLevel(reports);
        setZoneStatus(zoneAlert);
        setLastUpdate(new Date());
        setIsLoading(false);
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [userLocation, radius, calculateZoneLevel]);

  const getZoneStyles = (level: ZoneLevel) => {
    switch (level) {
      case 'critical':
        return {
          container: 'bg-gradient-to-r from-red-900 to-red-700 text-white border-red-900 shadow-2xl animate-pulse',
          icon: '🚨',
          text: 'text-white',
          button: 'bg-white text-red-900 hover:bg-red-50'
        };
      case 'red':
        return {
          container: 'bg-gradient-to-r from-red-600 to-red-500 text-white border-red-600 shadow-xl',
          icon: '🔴',
          text: 'text-white',
          button: 'bg-white text-red-600 hover:bg-red-50'
        };
      case 'yellow':
        return {
          container: 'bg-gradient-to-r from-yellow-500 to-yellow-400 text-yellow-900 border-yellow-500 shadow-lg',
          icon: '🟡',
          text: 'text-yellow-900',
          button: 'bg-yellow-900 text-white hover:bg-yellow-800'
        };
      case 'green':
      default:
        return {
          container: 'bg-gradient-to-r from-green-500 to-green-400 text-green-900 border-green-500 shadow-md',
          icon: '🟢',
          text: 'text-green-900',
          button: 'bg-green-900 text-white hover:bg-green-800'
        };
    }
  };

  const styles = getZoneStyles(zoneStatus.level);

  if (isLoading) {
    return (
      <div className={`p-4 bg-gray-100 rounded-lg border animate-pulse ${className}`}>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.container} rounded-lg border-2 p-4 md:p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-2xl md:text-3xl">{styles.icon}</span>
          <div>
            <h3 className={`font-bold text-lg md:text-xl ${styles.text}`}>
              {zoneStatus.level.toUpperCase()} ZONE
            </h3>
            <p className={`text-sm opacity-90 ${styles.text}`}>
              {zoneStatus.count} active incident{zoneStatus.count !== 1 ? 's' : ''} in {radius}km radius
            </p>
          </div>
        </div>
        
        {/* Live indicator */}
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-current rounded-full animate-pulse"></div>
          <span className={`text-xs font-medium ${styles.text}`}>LIVE</span>
        </div>
      </div>

      {/* Description */}
      <p className={`text-sm md:text-base font-medium mb-4 ${styles.text}`}>
        {zoneStatus.description}
      </p>

      {/* Action Items */}
      {zoneStatus.actions.length > 0 && (
        <div className="mb-4">
          <h4 className={`font-semibold mb-2 text-sm ${styles.text}`}>Recommended Actions:</h4>
          <ul className="space-y-1">
            {zoneStatus.actions.map((action, index) => (
              <li key={index} className={`text-xs md:text-sm flex items-start ${styles.text}`}>
                <span className="mr-2 mt-0.5">•</span>
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Quick Stats */}
      {zoneStatus.count > 0 && (
        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
          <div className={`bg-black bg-opacity-20 rounded p-2 ${styles.text}`}>
            <div className="text-lg font-bold">
              {zoneStatus.reports.filter(r => r.urgency === 'high').length}
            </div>
            <div className="text-xs">High</div>
          </div>
          <div className={`bg-black bg-opacity-20 rounded p-2 ${styles.text}`}>
            <div className="text-lg font-bold">
              {zoneStatus.reports.filter(r => r.urgency === 'medium').length}
            </div>
            <div className="text-xs">Medium</div>
          </div>
          <div className={`bg-black bg-opacity-20 rounded p-2 ${styles.text}`}>
            <div className="text-lg font-bold">
              {zoneStatus.reports.filter(r => r.urgency === 'low').length}
            </div>
            <div className="text-xs">Low</div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs">
        <span className={`${styles.text} opacity-75`}>
          Last updated: {lastUpdate.toLocaleTimeString()}
        </span>
        
        {zoneStatus.level === 'critical' && (
          <button 
            className={`px-3 py-1 rounded-full text-xs font-bold ${styles.button} transition-colors`}
            onClick={() => window.open('tel:112')}
          >
            🚨 CALL 112
          </button>
        )}
      </div>
    </div>
  );
};

// Mini version for header/navbar
export const MiniZoneAlert: React.FC<{ userLocation?: { lat: number; lng: number } }> = ({ userLocation }) => {
  const [zoneLevel, setZoneLevel] = useState<ZoneLevel>('green');
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    if (!userLocation) return;

    const unsubscribe = reportService.subscribeToLocationBasedAlerts(
      userLocation.lat,
      userLocation.lng,
      3, // 3km radius for mini alert
      (reports) => {
        const activeReports = reports.filter(r => r.status !== 'resolved');
        const highUrgency = activeReports.filter(r => r.urgency === 'high');
        const mediumUrgency = activeReports.filter(r => r.urgency === 'medium');
        
        let level: ZoneLevel = 'green';
        if (highUrgency.length >= 3 || (highUrgency.length >= 1 && mediumUrgency.length >= 3)) {
          level = 'critical';
        } else if (highUrgency.length >= 1 || activeReports.length >= 5) {
          level = 'red';
        } else if (mediumUrgency.length >= 1 || activeReports.length >= 2) {
          level = 'yellow';
        }
        
        setZoneLevel(level);
        setAlertCount(activeReports.length);
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [userLocation]);

  const getZoneIcon = (level: ZoneLevel) => {
    switch (level) {
      case 'critical': return '🚨';
      case 'red': return '🔴';
      case 'yellow': return '🟡';
      case 'green': default: return '🟢';
    }
  };

  const getZoneColor = (level: ZoneLevel) => {
    switch (level) {
      case 'critical': return 'bg-red-900 text-white animate-pulse';
      case 'red': return 'bg-red-600 text-white';
      case 'yellow': return 'bg-yellow-500 text-yellow-900';
      case 'green': default: return 'bg-green-500 text-green-900';
    }
  };

  return (
    <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getZoneColor(zoneLevel)}`}>
      <span>{getZoneIcon(zoneLevel)}</span>
      <span className="hidden sm:inline">{zoneLevel.toUpperCase()}</span>
      {alertCount > 0 && (
        <span className="bg-black bg-opacity-30 px-1.5 py-0.5 rounded-full text-xs">
          {alertCount}
        </span>
      )}
    </div>
  );
};
