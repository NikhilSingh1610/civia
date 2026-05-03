import React, { useState, useEffect } from 'react';
import { ZoneAlertSystem, MiniZoneAlert } from './ZoneAlertSystem';
import { ZoneNotificationManager } from './ZoneNotification';
import { AlertCard } from './AlertCard';
import { reportService, type Report } from '../utils/aws';

interface ZoneAlertDashboardProps {
  className?: string;
}

export const ZoneAlertDashboard: React.FC<ZoneAlertDashboardProps> = ({ className = "" }) => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string>("");
  const [urgentReports, setUrgentReports] = useState<Report[]>([]);
  const [selectedRadius, setSelectedRadius] = useState(5);
  const [isLocationLoading, setIsLocationLoading] = useState(true);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setIsLocationLoading(false);
        },
        (error) => {
          setLocationError(`Location access denied: ${error.message}`);
          setIsLocationLoading(false);
          // Fallback to a default location (Mumbai, India)
          setUserLocation({ lat: 19.0760, lng: 72.8777 });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      setLocationError("Geolocation not supported");
      setIsLocationLoading(false);
      // Fallback location
      setUserLocation({ lat: 19.0760, lng: 72.8777 });
    }
  }, []);

  // Subscribe to urgent alerts
  useEffect(() => {
    const unsubscribe = reportService.subscribeToUrgentAlerts((reports) => {
      setUrgentReports(reports);
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleReportStatusChange = async (reportId: string, newStatus: Report['status']) => {
    try {
      await reportService.updateReportStatus(reportId, newStatus);
    } catch (error) {
      console.error('Error updating report status:', error);
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Zone Notification Manager */}
      <ZoneNotificationManager />

      {/* Location Status */}
      {isLocationLoading && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent"></div>
            <span className="text-blue-800">Getting your location...</span>
          </div>
        </div>
      )}

      {locationError && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <span className="text-yellow-600">⚠️</span>
            <div>
              <p className="text-yellow-800 font-medium">Location Access Limited</p>
              <p className="text-yellow-700 text-sm">{locationError}</p>
              <p className="text-yellow-600 text-xs mt-1">Using fallback location for zone alerts</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Zone Alert System */}
      {userLocation && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Zone Alert Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">Zone Alert Status</h2>
                <div className="flex items-center space-x-2">
                  <label htmlFor="radius" className="text-sm text-gray-600">Radius:</label>
                  <select
                    id="radius"
                    value={selectedRadius}
                    onChange={(e) => setSelectedRadius(Number(e.target.value))}
                    className="text-sm border border-gray-300 rounded px-2 py-1"
                  >
                    <option value={1}>1 km</option>
                    <option value={3}>3 km</option>
                    <option value={5}>5 km</option>
                    <option value={10}>10 km</option>
                    <option value={20}>20 km</option>
                  </select>
                </div>
              </div>
              
              <ZoneAlertSystem 
                userLocation={userLocation}
                radius={selectedRadius}
              />
            </div>
          </div>

          {/* Quick Stats */}
          <div className="space-y-4">
            {/* Mini Zone Alert */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Current Zone</h3>
              <MiniZoneAlert userLocation={userLocation} />
            </div>

            {/* Emergency Actions */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Emergency Actions</h3>
              <div className="space-y-2">
                <button 
                  onClick={() => window.open('tel:112')}
                  className="w-full bg-red-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  🚨 Emergency Services (112)
                </button>
                <button 
                  onClick={() => window.open('tel:100')}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  👮 Police (100)
                </button>
                <button 
                  onClick={() => window.open('tel:101')}
                  className="w-full bg-orange-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-orange-700 transition-colors"
                >
                  🚒 Fire Service (101)
                </button>
                <button 
                  onClick={() => window.open('tel:108')}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-green-700 transition-colors"
                >
                  🚑 Ambulance (108)
                </button>
              </div>
            </div>

            {/* Location Info */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Your Location</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Latitude:</strong> {userLocation.lat.toFixed(6)}</p>
                <p><strong>Longitude:</strong> {userLocation.lng.toFixed(6)}</p>
                <p><strong>Monitoring Radius:</strong> {selectedRadius} km</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Urgent Alerts Section */}
      {urgentReports.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-2xl">🚨</span>
            <h2 className="text-xl font-bold text-red-600">Urgent Alerts</h2>
            <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-sm font-medium">
              {urgentReports.length} active
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {urgentReports.slice(0, 6).map((report) => (
              <AlertCard 
                key={report.id} 
                alert={report}
                onStatusChange={handleReportStatusChange}
              />
            ))}
          </div>
          
          {urgentReports.length > 6 && (
            <div className="mt-4 text-center">
              <p className="text-gray-600 text-sm">
                Showing 6 of {urgentReports.length} urgent alerts
              </p>
            </div>
          )}
        </div>
      )}

      {/* Zone Legend */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Zone Alert Levels</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
            <span className="text-2xl">🟢</span>
            <div>
              <h4 className="font-semibold text-green-800">Green Zone</h4>
              <p className="text-green-700 text-sm">Safe area, minimal incidents</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
            <span className="text-2xl">🟡</span>
            <div>
              <h4 className="font-semibold text-yellow-800">Yellow Zone</h4>
              <p className="text-yellow-700 text-sm">Caution advised, medium risk</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg border border-red-200">
            <span className="text-2xl">🔴</span>
            <div>
              <h4 className="font-semibold text-red-800">Red Zone</h4>
              <p className="text-red-700 text-sm">High danger, avoid area</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-red-100 rounded-lg border border-red-300">
            <span className="text-2xl">🚨</span>
            <div>
              <h4 className="font-semibold text-red-900">Critical Zone</h4>
              <p className="text-red-800 text-sm">Extreme danger, evacuate</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
