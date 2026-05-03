import React from 'react';
import { EmergencyContacts } from '../components/EmergencyContacts';

export const Emergency: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <EmergencyContacts />
    </div>
  );
};
