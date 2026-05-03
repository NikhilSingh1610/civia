/**
 * Development Configuration for Civia App
 * 
 * This file controls development-specific features and settings.
 * 
 * Quick Setup:
 * 1. Set BYPASS_AUTH to true to skip login during development
 * 2. Set BYPASS_AUTH to false to test the full authentication flow
 * 3. Use the dev panel (🛠️ button) in the bottom-right corner to switch users
 * 4. The DEV indicator in the navbar shows when you're in development mode
 * 
 * Features:
 * - Auto-login with mock user data
 * - User switching in dev panel
 * - Reset & reload functionality
 * - Environment indicators
 */

// Development configuration
export const DEV_CONFIG = {
  // 🔧 MAIN SETTING: Set to true to bypass login in development
  // Change this to false if you want to test the login flow
  BYPASS_AUTH: true,
  
  // Mock user data for development
  MOCK_USER: {
    id: 'dev-user-1',
    name: 'Dev User',
    email: 'dev@civia.app',
    phoneNumber: '9876543210',
    region: 'North India',
    state: 'Delhi',
    city: 'New Delhi',
    role: 'user' as 'user',
    avatar: '👩‍💻',
    isAuthenticated: true
  },
  
  // Other dev settings
  ENABLE_DEV_TOOLS: true,
  MOCK_API_CALLS: true,
  DEV_PORT: 5173,
  
  // Show dev mode indicator
  SHOW_DEV_INDICATOR: true
};

// Check if we're in development mode
export const isDevelopment = () => {
  return import.meta.env.DEV || import.meta.env.MODE === 'development';
};

// Check if auth bypass is enabled
export const shouldBypassAuth = () => {
  return isDevelopment() && DEV_CONFIG.BYPASS_AUTH;
};
