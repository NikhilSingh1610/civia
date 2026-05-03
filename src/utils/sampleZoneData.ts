import { reportService } from './aws';

// Sample data for testing zone alerts
export const createSampleZoneAlerts = async () => {
  const sampleReports = [
    // Critical Zone - Multiple High Urgency
    {
      type: 'Building Fire Emergency',
      description: 'Large commercial building fire with multiple casualties reported. Fire brigade and ambulance services on scene. Immediate evacuation of surrounding area required.',
      location: 'Commercial Complex, Sector 15, Noida',
      urgency: 'high' as const,
      coordinates: { lat: 28.5355, lng: 77.3910 }
    },
    {
      type: 'Chemical Leak Emergency',
      description: 'Industrial chemical leak detected. Toxic fumes spreading. Emergency services establishing safety perimeter.',
      location: 'Industrial Area, Sector 16, Noida',
      urgency: 'high' as const,
      coordinates: { lat: 28.5365, lng: 77.3920 }
    },
    {
      type: 'Building Collapse Emergency',
      description: 'Under-construction building partially collapsed. Multiple people trapped. Rescue operations in progress.',
      location: 'Construction Site, Sector 18, Noida',
      urgency: 'high' as const,
      coordinates: { lat: 28.5385, lng: 77.3940 }
    },

    // Red Zone - High Urgency
    {
      type: 'Traffic Accident Emergency',
      description: 'Multi-vehicle collision on highway. Multiple injuries reported. Traffic completely blocked.',
      location: 'Noida Expressway, Sector 25',
      urgency: 'high' as const,
      coordinates: { lat: 28.5500, lng: 77.4100 }
    },

    // Yellow Zone - Medium Urgency
    {
      type: 'Water Supply Disruption',
      description: 'Major water pipeline burst causing supply disruption to residential areas. Repair work in progress.',
      location: 'Residential Area, Sector 20, Noida',
      urgency: 'medium' as const,
      coordinates: { lat: 28.5450, lng: 77.4000 }
    },
    {
      type: 'Power Outage Issue',
      description: 'Transformer failure causing power outage in multiple sectors. Estimated repair time 4-6 hours.',
      location: 'Sectors 21-25, Noida',
      urgency: 'medium' as const,
      coordinates: { lat: 28.5480, lng: 77.4050 }
    },

    // Green Zone - Low Urgency  
    {
      type: 'Street Light Malfunction',
      description: 'Several street lights not working on main road. No immediate safety concern during daytime.',
      location: 'Main Road, Sector 30, Noida',
      urgency: 'low' as const,
      coordinates: { lat: 28.5600, lng: 77.4200 }
    },

    // Mumbai samples (for users in Mumbai)
    {
      type: 'Waterlogging Emergency',
      description: 'Heavy rainfall causing severe waterlogging. Traffic movement severely affected. Avoid this area.',
      location: 'Sion-Panvel Highway, Mumbai',
      urgency: 'high' as const,
      coordinates: { lat: 19.0430, lng: 72.8570 }
    },
    {
      type: 'Railway Track Disruption',
      description: 'Technical snag on Central Railway line. Train services delayed by 30-45 minutes.',
      location: 'Kurla Railway Station, Mumbai',
      urgency: 'medium' as const,
      coordinates: { lat: 19.0728, lng: 72.8826 }
    },

    // Delhi samples
    {
      type: 'Air Quality Emergency',
      description: 'Severe air pollution levels detected. Health advisory issued for sensitive groups.',
      location: 'Central Delhi Area',
      urgency: 'medium' as const,
      coordinates: { lat: 28.6139, lng: 77.2090 }
    }
  ];

  console.log('Creating sample zone alert data...');
  
  try {
    for (const report of sampleReports) {
      await reportService.addReport(report);
      // Add small delay to avoid overwhelming the database
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    console.log('Sample zone alert data created successfully!');
  } catch (error) {
    console.error('Error creating sample data:', error);
  }
};

// Function to clear all reports (for testing)
export const clearAllReports = async () => {
  console.log('Note: Clear function would need to be implemented with proper database admin permissions');
  console.log('For now, you can manually delete reports from the AWS backend or DynamoDB console');
};

// Test notification function
export const testZoneNotifications = () => {
  if (typeof window !== 'undefined' && (window as any).addZoneNotification) {
    // Test different zone levels
    setTimeout(() => {
      (window as any).addZoneNotification('yellow', 'Medium risk incidents detected in your area', 2);
    }, 1000);

    setTimeout(() => {
      (window as any).addZoneNotification('red', 'High danger zone - serious incidents reported nearby', 3);
    }, 3000);

    setTimeout(() => {
      (window as any).addZoneNotification('critical', 'CRITICAL DANGER ZONE - Multiple severe incidents - EVACUATE IMMEDIATELY', 5);
    }, 5000);
  }
};

// Location-based sample data generator
export const createLocationBasedSamples = async (lat: number, lng: number) => {
  const nearbyReports = [
    {
      type: 'Local Traffic Incident',
      description: 'Minor fender bender causing traffic slowdown. Emergency services notified.',
      location: `Near ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      urgency: 'low' as const,
      coordinates: { 
        lat: lat + (Math.random() - 0.5) * 0.01, 
        lng: lng + (Math.random() - 0.5) * 0.01 
      }
    },
    {
      type: 'Infrastructure Maintenance',
      description: 'Road repair work in progress. Lane closure causing traffic diversion.',
      location: `Near ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      urgency: 'medium' as const,
      coordinates: { 
        lat: lat + (Math.random() - 0.5) * 0.02, 
        lng: lng + (Math.random() - 0.5) * 0.02 
      }
    }
  ];

  try {
    for (const report of nearbyReports) {
      await reportService.addReport(report);
    }
    console.log(`Created location-based samples near ${lat}, ${lng}`);
  } catch (error) {
    console.error('Error creating location-based samples:', error);
  }
};
