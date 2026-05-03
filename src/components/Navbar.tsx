import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { isDevelopment } from '../config/dev';
import { MiniZoneAlert } from './ZoneAlertSystem';
import { useTheme } from '../contexts/ThemeContext';
import { IconButton } from './ui/Button';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useUser();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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

  const primaryNavItems = [
    { path: '/', label: 'Home', shortLabel: 'Home' },
    { path: '/report', label: 'Report Issue', shortLabel: 'Report' },
    { path: '/alerts', label: 'Live Alerts', shortLabel: 'Alerts' },
  ];

  const secondaryNavItems = [
    { path: '/emergency', label: 'Emergency Contacts' },
    { path: '/profile', label: 'My Profile' },
  ];

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {/* Desktop Navigation - Top */}
      <nav className="hidden md:block ops-nav sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="text-xl font-semibold flex items-center">
                Civia
                {isDevelopment() && (
                  <span className="ml-2 px-2 py-1 text-xs bg-indigo-600 text-white rounded-full">
                    DEV
                  </span>
                )}
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              {/* Zone Alert Mini Widget */}
              {userLocation && (
                <MiniZoneAlert userLocation={userLocation} />
              )}
              
              <div className="flex items-baseline space-x-2">
                {primaryNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`ops-nav-link ${
                      location.pathname === item.path
                        ? 'ops-nav-link-active'
                        : 'ops-nav-link-inactive'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* Desktop User Dropdown */}
              {/* Theme toggle */}
              <IconButton
                onClick={() => toggleTheme()}
                variant="secondary"
                size="sm"
                icon={theme === 'dark' ? '🌙' : '☀️'}
              />

              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 text-blue-100 hover:text-white focus:outline-none"
                >
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center ring-2 ring-white/20">
                    <span className="text-sm font-semibold">
                      {user?.name?.charAt(0)?.toUpperCase() || '👤'}
                    </span>
                  </div>
                  <span className="text-sm font-medium hidden lg:block">{user?.name || 'User'}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setIsDropdownOpen(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-lg py-1 z-50 border border-slate-200">
                      <div className="px-4 py-2 text-sm text-slate-700 border-b border-slate-100">
                        <div className="font-medium">{user?.name}</div>
                        <div className="text-slate-500">{user?.email}</div>
                        {user?.city && user?.state && (
                          <div className="text-slate-500 text-xs">{user.city}, {user.state}</div>
                        )}
                      </div>
                      
                      {secondaryNavItems.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setIsDropdownOpen(false)}
                          className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          {item.label}
                        </Link>
                      ))}
                      
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        🚪 Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation - Top Header */}
      <header className="md:hidden ops-nav sticky top-0 z-40">
        <div className="flex justify-between items-center h-14 px-4">
          <Link to="/" className="text-lg font-semibold flex items-center">
            Civia
            {isDevelopment() && (
              <span className="ml-2 px-1.5 py-0.5 text-xs bg-indigo-600 text-white rounded-full">
                DEV
              </span>
            )}
          </Link>
          <div className="flex items-center space-x-2">
            <IconButton
              onClick={() => toggleTheme()}
              variant="secondary"
              size="sm"
              icon={theme === 'dark' ? '🌙' : '☀️'}
            />

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-blue-100 hover:text-white hover:bg-blue-600 focus:outline-none"
            >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <>
            <div 
              className="fixed inset-0 bg-black bg-opacity-50 z-10" 
              onClick={() => setIsMobileMenuOpen(false)}
            ></div>
            <div className="absolute top-14 left-0 right-0 bg-white shadow-lg z-50 border-b border-slate-200">
              <div className="py-2">
                {/* User Info */}
                <div className="px-4 py-3 border-b bg-slate-50">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium">
                        {user?.name?.charAt(0)?.toUpperCase() || '👤'}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-slate-800">{user?.name}</div>
                      <div className="text-sm text-slate-500">{user?.email}</div>
                    </div>
                  </div>
                </div>

                {/* Navigation Links */}
                <div className="py-2">
                  {primaryNavItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center px-4 py-3 text-sm font-medium ${
                        location.pathname === item.path
                          ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <div className="mt-2 border-t border-slate-100"></div>
                  {secondaryNavItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center px-4 py-3 text-sm font-medium ${
                        location.pathname === item.path
                          ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>

                {/* Logout */}
                <div className="border-t py-2">
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <span className="mr-3 text-lg">🚪</span>
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </header>

      {/* Mobile Navigation - Bottom Fixed */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 ops-bottom-nav z-30">
        <div className="grid grid-cols-3 h-16">
          {primaryNavItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`ops-bottom-link ${
                location.pathname === item.path
                  ? 'ops-bottom-link-active'
                  : 'ops-bottom-link-inactive'
              }`}
            >
              <span className="text-xs font-medium">{item.shortLabel}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile content padding bottom to account for fixed navbar */}
      <div className="md:hidden h-16"></div>
    </>
  );
};