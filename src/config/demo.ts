/**
 * Demo Configuration for Civia App
 * 
 * This file contains all demo-specific data, scenarios, and configurations
 * to showcase the app's capabilities during presentations and hackathons.
 */

export const DEMO_CONFIG = {
  // Enable/disable demo mode
  DEMO_MODE: false,
  
  // Demo scenarios that can be triggered
  SCENARIOS: {
    FLOOD_ALERT: 'flood_alert',
    FIRE_EMERGENCY: 'fire_emergency',
    TRAFFIC_INCIDENT: 'traffic_incident',
    NORMAL_DAY: 'normal_day'
  },
  
  // Demo timing (in milliseconds)
  TIMING: {
    ALERT_DELAY: 3000,      // 3 seconds
    NOTIFICATION_DURATION: 5000, // 5 seconds
    AUTO_PROGRESS: 8000     // 8 seconds between scenario steps
  }
};

// Demo user profiles for different scenarios
export const DEMO_USERS = {
  CITIZEN: {
    id: 'demo-citizen-1',
    name: 'Priya Sharma',
    email: 'priya.demo@civia.app',
    phone: '+91 98765 43210',
    city: 'Mumbai',
    state: 'Maharashtra',
    role: 'citizen',
    avatar: '👩‍💼',
    location: { lat: 19.0760, lng: 72.8777 }
  },
  
  RESPONDER: {
    id: 'demo-responder-1',
    name: 'Inspector Raj Patel',
    email: 'raj.demo@civia.app',
    phone: '+91 98765 43211',
    city: 'Mumbai',
    state: 'Maharashtra',
    role: 'responder',
    avatar: '👮‍♂️',
    location: { lat: 19.0820, lng: 72.8820 }
  },
  
  ADMIN: {
    id: 'demo-admin-1',
    name: 'Dr. Meera Singh',
    email: 'meera.demo@civia.app',
    phone: '+91 98765 43212',
    city: 'Mumbai',
    state: 'Maharashtra',
    role: 'admin',
    avatar: '👩‍⚕️',
    location: { lat: 19.0700, lng: 72.8700 }
  }
};

// Demo reports with realistic data
export const DEMO_REPORTS = [
  {
    id: 'demo-report-1',
    type: 'flooding',
    description: 'Heavy rainfall has caused severe waterlogging near Andheri Station. Water level is approximately 2 feet deep, making it difficult for vehicles to pass.',
    location: 'SV Road, Andheri West, Mumbai',
    urgency: 'high' as const,
    status: 'open' as const,
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    userId: 'demo-citizen-1',
    coordinates: {
      lat: 19.1197,
      lng: 72.8464
    },
    images: [
      'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=400',
      'https://images.unsplash.com/photo-1574687585423-d45de5b37a94?w=400'
    ]
  },
  
  {
    id: 'demo-report-2',
    type: 'fire',
    description: 'Smoke spotted from 5th floor of residential building. Fire department has been notified. Residents are evacuating.',
    location: 'Hill Road, Bandra West, Mumbai',
    urgency: 'high' as const,
    status: 'in-progress' as const,
    timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
    userId: 'demo-citizen-1',
    coordinates: {
      lat: 19.0596,
      lng: 72.8295
    },
    images: [
      'https://images.unsplash.com/photo-1516117172878-fd2c41f4a759?w=400'
    ]
  },
  
  {
    id: 'demo-report-3',
    type: 'traffic',
    description: 'Multiple vehicle collision on Eastern Express Highway causing major traffic congestion. Ambulance services required.',
    location: 'Eastern Express Highway, Kurla',
    urgency: 'medium' as const,
    status: 'resolved' as const,
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    userId: 'demo-responder-1',
    coordinates: {
      lat: 19.1075,
      lng: 72.8263
    },
    images: [
      'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400'
    ]
  }
];

// Demo zone alerts for different scenarios
export const DEMO_ZONE_ALERTS = [
  {
    id: 'demo-alert-1',
    type: 'flood',
    title: 'Flood Warning - Western Suburbs',
    message: 'Heavy rainfall predicted in next 2 hours. Avoid low-lying areas in Andheri, Juhu, and Versova.',
    severity: 'high',
    location: {
      center: { lat: 19.1197, lng: 72.8464 },
      radius: 5000 // 5km radius
    },
    timestamp: new Date(),
    isActive: true,
    affectedAreas: ['Andheri West', 'Juhu', 'Versova', 'Lokhandwala'],
    instructions: [
      'Avoid waterlogged roads',
      'Use alternate routes via Jogeshwari',
      'Keep emergency contacts handy',
      'Stay indoors if possible'
    ]
  },
  
  {
    id: 'demo-alert-2',
    type: 'fire',
    title: 'Fire Emergency - Bandra Area',
    message: 'Active fire incident on Hill Road. Fire brigade on site. Avoid area for next 1-2 hours.',
    severity: 'critical',
    location: {
      center: { lat: 19.0596, lng: 72.8295 },
      radius: 1000 // 1km radius
    },
    timestamp: new Date(Date.now() - 1000 * 60 * 10),
    isActive: true,
    affectedAreas: ['Hill Road', 'Linking Road', 'Carter Road'],
    instructions: [
      'Avoid Hill Road area',
      'Use Linking Road as alternate',
      'Keep windows closed due to smoke',
      'Report any additional fire spots'
    ]
  }
];

// Demo scenario scripts for guided presentation
export const DEMO_SCENARIOS = {
  [DEMO_CONFIG.SCENARIOS.FLOOD_ALERT]: {
    title: 'Monsoon Flood Response Demo',
    duration: 120000, // 2 minutes
    steps: [
      {
        step: 1,
        title: 'Citizen Reports Flooding',
        action: 'show_report_form',
        data: DEMO_REPORTS[0],
        message: 'A citizen notices waterlogging and quickly reports it through the app'
      },
      {
        step: 2,
        title: 'Real-time Zone Alert Triggered',
        action: 'trigger_zone_alert',
        data: DEMO_ZONE_ALERTS[0],
        message: 'System automatically creates zone alert for affected area'
      },
      {
        step: 3,
        title: 'Other Citizens Get Notified',
        action: 'show_notifications',
        message: 'People in the zone receive instant alerts on their phones'
      },
      {
        step: 4,
        title: 'Collaborative Response',
        action: 'show_upvotes',
        message: 'Multiple citizens confirm the report, increasing its priority'
      }
    ]
  },
  
  [DEMO_CONFIG.SCENARIOS.FIRE_EMERGENCY]: {
    title: 'Fire Emergency Response Demo',
    duration: 90000, // 1.5 minutes
    steps: [
      {
        step: 1,
        title: 'Critical Fire Report',
        action: 'show_report_form',
        data: DEMO_REPORTS[1],
        message: 'Urgent fire incident reported with photo evidence'
      },
      {
        step: 2,
        title: 'Immediate Zone Alert',
        action: 'trigger_zone_alert',
        data: DEMO_ZONE_ALERTS[1],
        message: 'Critical alert sent to all nearby residents and responders'
      },
      {
        step: 3,
        title: 'Emergency Services Coordinated',
        action: 'show_responder_view',
        message: 'Fire department and police get real-time updates'
      }
    ]
  }
};

// Demo analytics data
export const DEMO_ANALYTICS = {
  totalReports: 1247,
  resolvedReports: 1089,
  activeAlerts: 3,
  responseTime: '4.2 minutes',
  citizenEngagement: '87%',
  monthlyGrowth: '+34%'
};

// Demo tips for presentation
export const DEMO_PRESENTATION_TIPS = [
  '🎯 Start with the problem: "Imagine your street is flooding but authorities don\'t know..."',
  '📱 Show the simple report process: "One tap, photo, submit - that\'s it!"',
  '🚨 Demonstrate real-time alerts: "Everyone nearby gets notified instantly"',
  '🤝 Highlight collaboration: "Multiple citizens can verify and upvote reports"',
  '📊 Show the impact: "Response time reduced from hours to minutes"',
  '🏆 End with the vision: "Making every citizen a civic superhero"'
];

export default DEMO_CONFIG;
