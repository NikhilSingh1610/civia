import React, { useState } from 'react';

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  preferences: {
    urgencyLevels: string[];
    categories: string[];
    radius: number;
  };
}

export const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    name: 'John Doe',
    email: 'john.doe@email.com',
    phone: '+1 (555) 123-4567',
    address: '123 Main St, City, State 12345',
    notifications: {
      email: true,
      sms: false,
      push: true,
    },
    preferences: {
      urgencyLevels: ['high', 'medium'],
      categories: ['Traffic Accident', 'Public Safety', 'Infrastructure Issue'],
      radius: 5,
    },
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      if (name.startsWith('notifications.')) {
        const notificationKey = name.split('.')[1] as keyof UserProfile['notifications'];
        setProfile(prev => ({
          ...prev,
          notifications: {
            ...prev.notifications,
            [notificationKey]: checked,
          },
        }));
      }
    } else if (name === 'radius') {
      setProfile(prev => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          radius: parseInt(value) || 5,
        },
      }));
    } else {
      setProfile(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    setProfile(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        categories: checked
          ? [...prev.preferences.categories, category]
          : prev.preferences.categories.filter(c => c !== category),
      },
    }));
  };

  const handleUrgencyChange = (urgency: string, checked: boolean) => {
    setProfile(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        urgencyLevels: checked
          ? [...prev.preferences.urgencyLevels, urgency]
          : prev.preferences.urgencyLevels.filter(u => u !== urgency),
      },
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // In a real app, you would save to your backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Profile saved:', profile);
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const reportCategories = [
    'Traffic Accident',
    'Road Damage',
    'Public Safety',
    'Infrastructure Issue',
    'Environmental Concern',
    'Community Event',
    'Other'
  ];

  const urgencyLevels = [
    { value: 'high', label: 'High', color: 'text-red-600' },
    { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
    { value: 'low', label: 'Low', color: 'text-green-600' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <div className="bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">
          <h1 className="text-2xl md:text-3xl font-bold">My Profile</h1>
          <p className="mt-2 text-sm md:text-base text-blue-100">
            Manage your account settings and notification preferences.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-4 md:py-8">
        <div className="bg-white rounded-lg shadow-md">
          {/* Profile Header */}
          <div className="px-4 md:px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
              <div className="flex items-center">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm md:text-xl font-bold flex-shrink-0">
                  {profile.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="ml-3 md:ml-4 min-w-0">
                  <h2 className="text-lg md:text-xl font-semibold text-gray-800 truncate">{profile.name}</h2>
                  <p className="text-sm md:text-base text-gray-600 truncate">{profile.email}</p>
                </div>
              </div>
              <button
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                disabled={isSaving}
                className={`w-full sm:w-auto px-4 py-2.5 md:py-2 rounded-lg font-medium transition-colors text-sm md:text-base ${
                  isEditing
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                } ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Edit Profile'}
              </button>
            </div>
          </div>

          <div className="p-4 md:p-6 space-y-6 md:space-y-8">
            {/* Personal Information */}
            <div>
              <h3 className="text-base md:text-lg font-semibold text-gray-800 mb-3 md:mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={profile.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 text-sm md:text-base"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={profile.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 text-sm md:text-base"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={profile.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 text-sm md:text-base"
                  />
                </div>
                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={profile.address}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 text-sm md:text-base"
                  />
                </div>
              </div>
            </div>

            {/* Notification Preferences */}
            <div>
              <h3 className="text-base md:text-lg font-semibold text-gray-800 mb-3 md:mb-4">Notification Preferences</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="notifications.email"
                    name="notifications.email"
                    checked={profile.notifications.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
                  />
                  <label htmlFor="notifications.email" className="ml-2 text-sm text-gray-700">
                    Email notifications
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="notifications.sms"
                    name="notifications.sms"
                    checked={profile.notifications.sms}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
                  />
                  <label htmlFor="notifications.sms" className="ml-2 text-sm text-gray-700">
                    SMS notifications
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="notifications.push"
                    name="notifications.push"
                    checked={profile.notifications.push}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
                  />
                  <label htmlFor="notifications.push" className="ml-2 text-sm text-gray-700">
                    Push notifications
                  </label>
                </div>
              </div>
            </div>

            {/* Alert Preferences */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Alert Preferences</h3>
              
              {/* Urgency Levels */}
              <div className="mb-6">
                <h4 className="text-md font-medium text-gray-700 mb-3">Notify me about alerts with urgency:</h4>
                <div className="space-y-2">
                  {urgencyLevels.map((urgency) => (
                    <div key={urgency.value} className="flex items-center">
                      <input
                        type="checkbox"
                        id={`urgency-${urgency.value}`}
                        checked={profile.preferences.urgencyLevels.includes(urgency.value)}
                        onChange={(e) => handleUrgencyChange(urgency.value, e.target.checked)}
                        disabled={!isEditing}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
                      />
                      <label htmlFor={`urgency-${urgency.value}`} className={`ml-2 text-sm ${urgency.color}`}>
                        {urgency.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Categories */}
              <div className="mb-6">
                <h4 className="text-md font-medium text-gray-700 mb-3">Interested categories:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {reportCategories.map((category) => (
                    <div key={category} className="flex items-center">
                      <input
                        type="checkbox"
                        id={`category-${category}`}
                        checked={profile.preferences.categories.includes(category)}
                        onChange={(e) => handleCategoryChange(category, e.target.checked)}
                        disabled={!isEditing}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
                      />
                      <label htmlFor={`category-${category}`} className="ml-2 text-sm text-gray-700">
                        {category}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Radius */}
              <div>
                <label htmlFor="radius" className="block text-md font-medium text-gray-700 mb-2">
                  Notification radius: {Math.round(profile.preferences.radius * 1.60934)} km
                </label>
                <input
                  type="range"
                  id="radius"
                  name="radius"
                  min="1"
                  max="50"
                  value={profile.preferences.radius}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                />
                <div className="flex justify-between text-sm text-gray-500 mt-1">
                  <span>2 km</span>
                  <span>80 km</span>
                </div>
              </div>
            </div>

            {/* Cancel button when editing */}
            {isEditing && (
              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
