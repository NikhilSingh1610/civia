import React, { useState, useEffect } from 'react';
import { AlertCard } from '../components/AlertCard';
import { ZoneAlertSystem } from '../components/ZoneAlertSystem';
import { useRealTimeAlerts } from '../hooks/useRealTimeAlerts';
import { reportService, type Report } from '../utils/aws';

export const Alerts: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Get user location for zone alerts
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          // Fallback to Mumbai if location access denied
          setUserLocation({ lat: 19.0760, lng: 72.8777 });
        }
      );
    }
  }, []);

  // Use the real-time alerts hook
  const { 
    alerts, 
    loading, 
    error, 
    refreshAlerts, 
    urgentAlerts, 
    unreadCount 
  } = useRealTimeAlerts({
    status: statusFilter !== 'all' ? statusFilter as Report['status'] : undefined,
    urgency: urgencyFilter !== 'all' ? urgencyFilter as Report['urgency'] : undefined,
    autoRefresh: true
  });

  // Filter alerts based on search term
  const filteredAlerts = alerts.filter(alert => {
    if (searchTerm) {
      return (
        alert.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return true;
  });

  const handleStatusChange = async (alertId: string, newStatus: Report['status']) => {
    try {
      await reportService.updateReportStatus(alertId, newStatus);
      // The real-time listener will automatically update the alerts
    } catch (error) {
      console.error('Error updating alert status:', error);
    }
  };

  const getStatusCounts = () => {
    return {
      all: alerts.length,
      open: alerts.filter(a => a.status === 'open').length,
      'in-progress': alerts.filter(a => a.status === 'in-progress').length,
      resolved: alerts.filter(a => a.status === 'resolved').length
    };
  };

  const statusCounts = getStatusCounts();

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <div className="bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Community Alerts</h1>
              <p className="mt-2 text-sm md:text-base text-blue-100">
                Stay informed about current issues and incidents in your community.
              </p>
            </div>
            
            {/* Real-time status indicators */}
            <div className="flex items-center space-x-4">
              {/* Unread count */}
              {unreadCount > 0 && (
                <div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                  {unreadCount} new
                </div>
              )}
              
              {/* Connection status */}
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${error ? 'bg-red-400' : 'bg-green-400'}`}></div>
                <span className="text-xs text-blue-100">
                  {error ? 'Disconnected' : 'Live'}
                </span>
              </div>
              
              {/* Refresh button */}
              <button
                onClick={refreshAlerts}
                disabled={loading}
                className="bg-blue-500 hover:bg-blue-400 text-white p-2 rounded-lg transition-colors disabled:opacity-50"
                title="Refresh alerts"
              >
                <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4 md:py-8">
        {/* Status Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
          {[
            { label: 'Total Alerts', count: statusCounts.all, color: 'bg-blue-500' },
            { label: 'Open', count: statusCounts.open, color: 'bg-red-500' },
            { label: 'In Progress', count: statusCounts['in-progress'], color: 'bg-yellow-500' },
            { label: 'Resolved', count: statusCounts.resolved, color: 'bg-green-500' }
          ].map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-3 md:p-6">
              <div className="flex items-center">
                <div className={`w-3 h-3 md:w-4 md:h-4 rounded-full ${stat.color} mr-2 md:mr-3 flex-shrink-0`}></div>
                <div className="min-w-0">
                  <p className="text-xs md:text-sm font-medium text-gray-600 truncate">{stat.label}</p>
                  <p className="text-lg md:text-2xl font-bold text-gray-900">{stat.count}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Zone Alert System */}
        {userLocation && (
          <div className="mb-6 md:mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Zone Alert Status</h2>
            <ZoneAlertSystem 
              userLocation={userLocation}
              radius={5}
              className="max-w-2xl"
            />
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-red-800">Connection Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && alerts.length === 0 && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading alerts...</p>
          </div>
        )}

        {/* Urgent Alerts Banner */}
        {urgentAlerts.length > 0 && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  🚨 {urgentAlerts.length} Urgent Alert{urgentAlerts.length > 1 ? 's' : ''} Requiring Immediate Attention
                </h3>
                <p className="text-sm text-red-700 mt-1">
                  High-priority incidents are currently active in your area.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-md p-4 md:p-6 mb-6 md:mb-8">
          <div className="space-y-4 md:grid md:grid-cols-4 md:gap-4 md:space-y-0">
            {/* Search */}
            <div className="md:col-span-2">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                Search Alerts
              </label>
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by type, description, or location..."
                className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
              />
            </div>

            {/* Status Filter */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            {/* Urgency Filter */}
            <div>
              <label htmlFor="urgency" className="block text-sm font-medium text-gray-700 mb-2">
                Urgency
              </label>
              <select
                id="urgency"
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value)}
                className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
              >
                <option value="all">All Urgency</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4 md:space-y-6">
          {filteredAlerts.length > 0 ? (
            filteredAlerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onStatusChange={handleStatusChange}
              />
            ))
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 md:p-12 text-center">
              <svg className="w-10 h-10 md:w-12 md:h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">No alerts found</h3>
              <p className="text-sm md:text-base text-gray-500">
                Try adjusting your filters or search terms to find alerts.
              </p>
            </div>
          )}
        </div>

        {filteredAlerts.length > 0 && (
          <div className="text-center mt-6 md:mt-8">
            <button className="w-full sm:w-auto px-6 py-3 md:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm md:text-base font-medium">
              Load More Alerts
            </button>
          </div>
        )}
        
      </div>
    </div>
  );
};
