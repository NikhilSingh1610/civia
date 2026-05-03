import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapView } from '../components/MapView';
import { AlertCard } from '../components/AlertCard';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { useReports, useReportStats } from '../hooks/useReports';

interface Alert {
  id: string;
  type: string;
  description: string;
  location: string;
  urgency: 'low' | 'medium' | 'high';
  timestamp: Date;
  status: 'open' | 'in-progress' | 'resolved';
}

interface MapLocation {
  id: string;
  lat: number;
  lng: number;
  type: string;
  description: string;
  urgency: 'low' | 'medium' | 'high';
}

export const Home: React.FC = () => {
  // Use real-time hooks
  const { reports: recentReports, loading: reportsLoading, updateReportStatus } = useReports({ 
    realtime: true, 
    limit: 10 
  });
  const { stats: realtimeStats, loading: statsLoading } = useReportStats();
  
  const [mapLocations, setMapLocations] = useState<MapLocation[]>([]);

  // Convert reports to map locations when reports change
  useEffect(() => {
    const locations: MapLocation[] = recentReports
      .filter(report => report.coordinates)
      .map(report => ({
        id: report.id!,
        lat: report.coordinates!.lat,
        lng: report.coordinates!.lng,
        type: report.type,
        description: report.description,
        urgency: report.urgency
      }));
    
    setMapLocations(locations);
  }, [recentReports]);

  // Mock data for map if no real data available
  useEffect(() => {
    if (mapLocations.length === 0) {
      const mockLocations: MapLocation[] = [
        {
          id: '1',
          lat: 40.7128,
          lng: -74.0060,
          type: 'Traffic Accident',
          description: 'Multi-car accident blocking the left lane',
          urgency: 'high'
        },
        {
          id: '2',
          lat: 40.7589,
          lng: -73.9851,
          type: 'Road Damage',
          description: 'Large pothole causing vehicle damage',
          urgency: 'medium'
        },
        {
          id: '3',
          lat: 40.7831,
          lng: -73.9712,
          type: 'Public Safety',
          description: 'Broken streetlight creating dangerous intersection',
          urgency: 'medium'
        }
      ];
      setMapLocations(mockLocations);
    }
  }, [mapLocations.length]);

  const statsDisplay = [
    { label: 'Open Reports', value: realtimeStats.open, color: 'text-red-600' },
    { label: 'In Progress', value: realtimeStats.inProgress, color: 'text-amber-600' },
    { label: 'Resolved Today', value: realtimeStats.resolved, color: 'text-emerald-600' },
    { label: 'Total Reports', value: realtimeStats.total, color: 'text-blue-600' }
  ];

  const handleStatusChange = async (alertId: string, newStatus: Alert['status']) => {
    try {
      await updateReportStatus(alertId, newStatus);
    } catch (error) {
      console.error('Failed to update report status:', error);
    }
  };

  return (
    <div className="min-h-screen civic-ops-bg">
      {/* Hero Section */}
      <section className="ops-hero text-slate-900">
        <div className="max-w-7xl mx-auto px-4 py-10 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-center">
            <div className="fade-in">
              <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.24em] text-blue-700 mb-4">
                <span className="h-2 w-2 rounded-full bg-blue-600"></span>
                <span>Community Operations</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-slate-900 mb-4">
                Welcome to Civia
              </h1>
              <p className="text-base md:text-lg text-slate-800 mb-6 max-w-2xl">
                Report issues fast, track what is changing, and keep your neighborhood safe with a real-time civic ops view.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/report"
                  className="w-full sm:w-auto ops-btn-primary"
                >
                  <span className="mr-2">📝</span>
                  Submit Report
                </Link>
                <Link
                  to="/emergency"
                  className="w-full sm:w-auto ops-btn-emergency"
                >
                  <span className="mr-2">🆘</span>
                  Emergency Contacts
                </Link>
              </div>
            </div>

            <div className="ops-brief slide-up">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm uppercase tracking-[0.3em] text-slate-500">Ops Brief</h2>
                <span className="ops-chip bg-blue-600 text-white">Live</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {statsDisplay.map((stat, index) => (
                  <div key={index} className="ops-brief-card">
                    <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">{stat.label}</p>
                    <p className={`text-2xl font-semibold ${stat.color}`}>
                      {statsLoading ? '...' : stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Map and Recent Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Map View */}
          <div className="ops-panel p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Current Issues Map</h2>
            <ErrorBoundary fallback={
              <div className="w-full flex items-center justify-center bg-slate-100 rounded-lg" style={{ height: '400px' }}>
                <div className="text-center p-8">
                  <svg className="w-12 h-12 text-slate-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">Map Unavailable</h3>
                  <p className="text-slate-500 text-sm">
                    The map component is temporarily unavailable.
                  </p>
                </div>
              </div>
            }>
              <MapView
                locations={mapLocations}
                height="400px"
                onMarkerClick={(location) => console.log('Marker clicked:', location)}
              />
            </ErrorBoundary>
          </div>

          {/* Recent Alerts */}
          <div className="ops-panel p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-slate-900">Recent Alerts</h2>
              <Link
                to="/alerts"
                className="text-slate-700 hover:text-slate-900 text-sm font-medium"
              >
                View All
              </Link>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
              {reportsLoading ? (
                <div className="text-center py-4">
                  <div className="loading-spinner mx-auto"></div>
                  <p className="text-slate-500 mt-2">Loading alerts...</p>
                </div>
              ) : recentReports.length > 0 ? (
                recentReports.slice(0, 3).map((report) => (
                  <div key={report.id} className="ops-card p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-slate-900">{report.type}</h3>
                      <span className={`ops-chip ${
                        report.urgency === 'high' ? 'bg-red-100 text-red-800' :
                        report.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {report.urgency}
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm mb-2">{report.description}</p>
                    <div className="flex justify-between items-center text-xs text-slate-500">
                      <span>{report.location}</span>
                      <span>{report.timestamp ? report.timestamp.toLocaleDateString() : 'Recent'}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-slate-500">No recent alerts</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 ops-panel p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Quick Actions</h2>
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Dispatch</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                to="/emergency"
                className="flex items-center p-4 border-2 border-red-300 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                <div className="bg-red-500 p-2 rounded-lg mr-3">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-red-800">🆘 Emergency</h3>
                  <p className="text-sm text-red-600">Quick access to emergency contacts</p>
                </div>
              </Link>

              <Link
                to="/report"
                className="flex items-center p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="bg-blue-100 p-2 rounded-lg mr-3">
                  <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Submit Report</h3>
                  <p className="text-sm text-slate-600">Report a new issue in your community</p>
                </div>
              </Link>

              <Link
                to="/alerts"
                className="flex items-center p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="bg-yellow-100 p-2 rounded-lg mr-3">
                  <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">View Alerts</h3>
                  <p className="text-sm text-slate-600">Check current community alerts</p>
                </div>
              </Link>

              <Link
                to="/profile"
                className="flex items-center p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="bg-green-100 p-2 rounded-lg mr-3">
                  <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">My Profile</h3>
                  <p className="text-sm text-slate-600">Manage your account and preferences</p>
                </div>
              </Link>
            </div>
        </div>
      </div>
    </div>
  );
};
