import React, { useState } from 'react';
import { DEV_CONFIG, isDevelopment } from '../config/dev';
import { useUser } from '../contexts/UserContext';
import { Button, IconButton } from './ui/Button';
import { Badge } from './ui/Badge';

export const DevModePanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, login, logout } = useUser();

  // Only show in development
  if (!isDevelopment()) {
    return null;
  }

  const toggleAuthBypass = () => {
    if (user?.isAuthenticated) {
      logout();
    } else {
      login(DEV_CONFIG.MOCK_USER);
    }
  };
  
  const switchUser = (userData: any) => {
    login(userData);
  };

  const mockUsers = [
    {
      id: 'dev-user-1',
      name: 'Dev User',
      email: 'dev@civia.app',
      phoneNumber: '9876543210',
      region: 'North India',
      state: 'Delhi',
      city: 'New Delhi',
      isAuthenticated: true
    },
    {
      id: 'dev-user-2',
      name: 'John Doe',
      email: 'john@example.com',
      phoneNumber: '9876543211',
      region: 'South India',
      state: 'Karnataka',
      city: 'Bangalore',
      isAuthenticated: true
    },
    {
      id: 'dev-user-3',
      name: 'Priya Sharma',
      email: 'priya@example.com',
      phoneNumber: '9876543212',
      region: 'West India',
      state: 'Maharashtra',
      city: 'Mumbai',
      isAuthenticated: true
    }
  ];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Toggle Button */}
      <IconButton
        onClick={() => setIsOpen(!isOpen)}
        variant="primary"
        title="Dev Mode Panel"
      >
        🛠️
      </IconButton>

      {/* Dev Panel */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-purple-600">🚀 Dev Mode</h3>
            <IconButton
              onClick={() => setIsOpen(false)}
            >
              ✕
            </IconButton>
          </div>

          {/* Current Status */}
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="text-sm font-medium text-gray-700 mb-1">Current User:</div>
            {user ? (
              <div className="text-sm text-gray-600">
                <div>{user.name}</div>
                <div>{user.email}</div>
                <div>{user.city}, {user.state}</div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">Not logged in</div>
            )}
          </div>

          {/* Auth Controls */}
          <div className="space-y-3">
            <Button
              onClick={toggleAuthBypass}
              fullWidth
              variant={
                user?.isAuthenticated
                  ? 'danger'
                  : 'success'
              }
            >
              {user?.isAuthenticated ? '🚪 Logout' : '🔓 Quick Login'}
            </Button>

            {/* User Switcher */}
            <div>
              <div className="text-sm font-medium text-gray-700 mb-2">Switch User:</div>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {mockUsers.map((mockUser) => (
                  <button
                    key={mockUser.id}
                    onClick={() => switchUser(mockUser)}
                    className={`w-full text-left p-2 text-xs rounded border transition-colors ${
                      user?.id === mockUser.id
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium">{mockUser.name}</div>
                    <div className="text-gray-500">{mockUser.city}, {mockUser.state}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Dev Info */}
            <div className="pt-3 border-t border-gray-200">
              <div className="text-xs text-gray-500 space-y-1">
                <div>🌱 Environment: {import.meta.env.MODE}</div>
                <div>🔧 Auth Bypass: {DEV_CONFIG.BYPASS_AUTH ? 'ON' : 'OFF'}</div>
                <div>📱 Port: {DEV_CONFIG.DEV_PORT}</div>
              </div>
            </div>

            {/* Reset Button */}
            <Button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              fullWidth
              variant="warning"
            >
              🔄 Reset & Reload
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
