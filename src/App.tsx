import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserProvider, useUser } from './contexts/UserContext';
import { AuthPortal } from './components/AuthPortal';
import { DevModePanel } from './components/DevModePanel';
import { Navbar } from './components/Navbar';
import { RealTimeAlertNotifier } from './components/RealTimeAlertNotifier';
import { ZoneNotificationManager } from './components/ZoneNotification';
import { Home } from './pages/Home';
import { Report } from './pages/Report';
import { Alerts } from './pages/Alerts';
import { Profile } from './pages/Profile';
import { Emergency } from './pages/Emergency';

const AppContent: React.FC = () => {
  const { user, login, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Civia...</p>
        </div>
      </div>
    );
  }

  if (!user || !user.isAuthenticated) {
    return <AuthPortal onLogin={login} />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/report" element={<Report />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
        
        {/* Real-time alert notifications */}
        <RealTimeAlertNotifier />
        
        {/* Zone-based notifications */}
        <ZoneNotificationManager />
        
        {/* Dev Mode Panel - only shows in development */}
        <DevModePanel />
      </div>
    </Router>
  );
};

function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}

export default App;
