import React from 'react';
import { DEMO_CONFIG, DEMO_ANALYTICS } from '../config/demo';

export const DemoSummary: React.FC = () => {
  if (!DEMO_CONFIG.DEMO_MODE) return null;

  return (
    <div className="fixed top-4 right-4 bg-purple-600 text-white p-3 rounded-lg shadow-lg z-30 max-w-xs">
      <div className="flex items-center space-x-2 mb-2">
        <span className="text-lg">🎭</span>
        <h3 className="font-bold text-sm">Demo Mode Active</h3>
      </div>
      
      <div className="text-xs space-y-1">
        <div className="flex justify-between">
          <span>Reports:</span>
          <span className="font-semibold">{DEMO_ANALYTICS.totalReports}</span>
        </div>
        <div className="flex justify-between">
          <span>Response Time:</span>
          <span className="font-semibold">{DEMO_ANALYTICS.responseTime}</span>
        </div>
        <div className="flex justify-between">
          <span>Engagement:</span>
          <span className="font-semibold">{DEMO_ANALYTICS.citizenEngagement}</span>
        </div>
      </div>
      
      <div className="mt-2 pt-2 border-t border-purple-400">
        <div className="text-xs text-purple-200">
          🎯 Ready for hackathon presentation!
        </div>
      </div>
    </div>
  );
};

export default DemoSummary;
