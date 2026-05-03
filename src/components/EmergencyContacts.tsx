import React, { useState } from 'react';

interface EmergencyContact {
  id: string;
  name: string;
  number: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'normal';
}

export const EmergencyContacts: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const emergencyContacts: EmergencyContact[] = [
    // National Emergency Numbers
    {
      id: 'police',
      name: 'Police',
      number: '100',
      description: 'For all police emergencies, crime reporting, and law enforcement assistance',
      category: 'emergency',
      priority: 'high'
    },
    {
      id: 'fire',
      name: 'Fire Brigade',
      number: '101',
      description: 'Fire emergencies, rescue operations, building collapses',
      category: 'emergency',
      priority: 'high'
    },
    {
      id: 'ambulance',
      name: 'Ambulance',
      number: '102',
      description: 'Medical emergencies, hospital transport, health crisis',
      category: 'emergency',
      priority: 'high'
    },
    {
      id: 'disaster',
      name: 'Disaster Management',
      number: '108',
      description: 'Natural disasters, emergency rescue, disaster response',
      category: 'emergency',
      priority: 'high'
    },
    
    // Specialized Emergency Services
    {
      id: 'women-helpline',
      name: 'Women Helpline',
      number: '1091',
      description: 'Women in distress, harassment, domestic violence',
      category: 'helpline',
      priority: 'high'
    },
    {
      id: 'child-helpline',
      name: 'Child Helpline',
      number: '1098',
      description: 'Child abuse, missing children, child labor, trafficking',
      category: 'helpline',
      priority: 'high'
    },
    {
      id: 'senior-citizen',
      name: 'Senior Citizen Helpline',
      number: '1091',
      description: 'Elderly abuse, health emergencies, social support',
      category: 'helpline',
      priority: 'medium'
    },
    {
      id: 'cyber-crime',
      name: 'Cyber Crime Helpline',
      number: '1930',
      description: 'Online fraud, cyber crimes, digital harassment',
      category: 'crime',
      priority: 'medium'
    },
    
    // Transport & Traffic
    {
      id: 'highway-helpline',
      name: 'Highway Helpline',
      number: '1033',
      description: 'Highway emergencies, road accidents, vehicle breakdown',
      category: 'transport',
      priority: 'medium'
    },
    {
      id: 'railway-enquiry',
      name: 'Railway Enquiry',
      number: '139',
      description: 'Train information, railway emergencies, passenger help',
      category: 'transport',
      priority: 'normal'
    },
    {
      id: 'railway-security',
      name: 'Railway Security',
      number: '182',
      description: 'Railway security, suspicious activities, passenger safety',
      category: 'transport',
      priority: 'medium'
    },
    
    // Health Services
    {
      id: 'medical-helpline',
      name: 'Medical Helpline',
      number: '104',
      description: 'Medical consultation, health advice, doctor referral',
      category: 'health',
      priority: 'medium'
    },
    {
      id: 'blood-bank',
      name: 'Blood Bank Helpline',
      number: '104',
      description: 'Blood donation, blood requirements, emergency blood',
      category: 'health',
      priority: 'medium'
    },
    {
      id: 'aids-helpline',
      name: 'AIDS Helpline',
      number: '1097',
      description: 'HIV/AIDS counseling, testing centers, support',
      category: 'health',
      priority: 'normal'
    },
    
    // Consumer & Services
    {
      id: 'consumer-helpline',
      name: 'Consumer Helpline',
      number: '1915',
      description: 'Consumer complaints, product issues, service problems',
      category: 'services',
      priority: 'normal'
    },
    {
      id: 'gas-leak',
      name: 'Gas Leak Helpline',
      number: '1906',
      description: 'LPG gas leakage, cylinder problems, safety concerns',
      category: 'utilities',
      priority: 'high'
    },
    {
      id: 'electricity-complaint',
      name: 'Electricity Complaint',
      number: '1912',
      description: 'Power outage, electrical faults, billing issues',
      category: 'utilities',
      priority: 'medium'
    },
    
    // Tourist & Travel
    {
      id: 'tourist-helpline',
      name: 'Tourist Helpline',
      number: '1363',
      description: 'Tourist assistance, travel information, emergency help',
      category: 'travel',
      priority: 'normal'
    },
    {
      id: 'incredible-india',
      name: 'Incredible India Helpline',
      number: '1363',
      description: 'Tourism information, travel guidance, cultural assistance',
      category: 'travel',
      priority: 'normal'
    },
    
    // Education & Employment
    {
      id: 'education-helpline',
      name: 'Education Helpline',
      number: '1800-11-8004',
      description: 'Educational queries, admission guidance, scholarship info',
      category: 'education',
      priority: 'normal'
    },
    {
      id: 'employment-helpline',
      name: 'Employment Helpline',
      number: '1800-425-1514',
      description: 'Job opportunities, skill development, employment schemes',
      category: 'employment',
      priority: 'normal'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Services', icon: '🏢' },
    { id: 'emergency', name: 'Emergency', icon: '🚨' },
    { id: 'helpline', name: 'Helplines', icon: '📞' },
    { id: 'crime', name: 'Crime', icon: '👮' },
    { id: 'transport', name: 'Transport', icon: '🚗' },
    { id: 'health', name: 'Health', icon: '🏥' },
    { id: 'utilities', name: 'Utilities', icon: '⚡' },
    { id: 'services', name: 'Services', icon: '🛠️' },
    { id: 'travel', name: 'Travel', icon: '✈️' },
    { id: 'education', name: 'Education', icon: '📚' },
    { id: 'employment', name: 'Employment', icon: '💼' }
  ];

  const filteredContacts = emergencyContacts.filter(contact => {
    const matchesCategory = selectedCategory === 'all' || contact.category === selectedCategory;
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.number.includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  const handleCall = (number: string, name: string) => {
    if (confirm(`Call ${name} at ${number}?`)) {
      window.location.href = `tel:${number}`;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Emergency Contacts</h1>
        <p className="text-gray-600 text-sm md:text-base">Quick access to important emergency numbers and helplines in India</p>
      </div>

      {/* Search Bar */}
      <div className="mb-4 md:mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Search emergency contacts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base"
          />
          <svg className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-wrap gap-2 md:gap-3">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center gap-1 md:gap-2 px-3 py-2 rounded-full transition-colors text-sm ${
                selectedCategory === category.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span className="text-sm md:text-base">{category.icon}</span>
              <span className="hidden sm:inline">{category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Emergency Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {filteredContacts.map((contact) => (
          <div
            key={contact.id}
            className={`bg-white rounded-lg shadow-md border-l-4 p-4 md:p-6 hover:shadow-lg transition-shadow ${
              contact.priority === 'high' ? 'border-red-500' :
              contact.priority === 'medium' ? 'border-yellow-500' : 'border-green-500'
            }`}
          >
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-base md:text-lg font-bold text-gray-800 leading-tight">{contact.name}</h3>
              <span className={`px-2 py-1 text-xs font-medium rounded-full border flex-shrink-0 ml-2 ${getPriorityColor(contact.priority)}`}>
                {contact.priority}
              </span>
            </div>
            
            <div className="mb-4">
              <div className="text-xl md:text-2xl font-bold text-blue-600 mb-2">{contact.number}</div>
              <p className="text-gray-600 text-sm leading-relaxed">{contact.description}</p>
            </div>
            
            <button
              onClick={() => handleCall(contact.number, contact.name)}
              className="w-full bg-blue-600 text-white py-2.5 md:py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm md:text-base font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              Call Now
            </button>
          </div>
        ))}
      </div>

      {filteredContacts.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">No emergency contacts found matching your search.</div>
        </div>
      )}

      {/* Emergency Instructions */}
      <div className="mt-12 bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-red-800 mb-3">🚨 Emergency Instructions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-red-700">
          <div>
            <h4 className="font-semibold mb-2">In case of immediate danger:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Call 100 (Police) immediately</li>
              <li>Stay calm and speak clearly</li>
              <li>Provide exact location details</li>
              <li>Follow operator instructions</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-2">For medical emergencies:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Call 102 (Ambulance) or 108</li>
              <li>Describe the emergency clearly</li>
              <li>Provide patient's condition</li>
              <li>Give precise address and landmarks</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
