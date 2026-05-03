import React from 'react';
import { ZoneAlertDashboard } from '../components/ZoneAlertDashboard';

export const ZoneAlerts: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <span className="text-3xl">🗺️</span>
            <h1 className="text-3xl font-bold text-gray-900">Zone Alert System</h1>
          </div>
          <p className="text-gray-600 text-lg">
            Real-time monitoring of safety zones in your area based on incident reports and urgency levels.
          </p>
        </div>

        {/* Zone Alert Dashboard */}
        <ZoneAlertDashboard />
      </div>
    </div>
  );
};
