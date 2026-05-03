
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, updateDoc, doc, onSnapshot, query, orderBy, where, Timestamp, getDoc, arrayUnion, increment } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';


// Firebase config is now sourced ONLY from environment variables.
// For Vite, expose only the public client config with VITE_ prefix. Note: Firebase web apiKey is not a secret
// but we still avoid committing a project-specific value here to discourage hard-coding.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Basic runtime validation to help developers
Object.entries(firebaseConfig).forEach(([k,v]) => {
  if (!v) {
    // eslint-disable-next-line no-console
    console.warn(`[Firebase] Missing env variable for ${k}. Define VITE_FIREBASE_* in your .env file.`);
  }
});


const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Helper function for distance calculation
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Report interface
export interface Report {
  id?: string;
  type: string;
  description: string;
  location: string;
  urgency: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'resolved';
  timestamp: Date;
  userId?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  images?: string[]; // Array of image URLs from Firebase Storage
  votes?: number;
  voters?: string[];
}

// Database operations
export const reportService = {
  // Upload images to Firebase Storage
  async uploadImages(images: File[], reportId: string): Promise<string[]> {
    try {
      const uploadPromises = images.map(async (image, index) => {
        const imageRef = ref(storage, `reports/${reportId}/image_${index}_${Date.now()}`);
        const snapshot = await uploadBytes(imageRef, image);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
      });
      
      const imageUrls = await Promise.all(uploadPromises);
      return imageUrls;
    } catch (error) {
      console.error('Error uploading images:', error);
      throw error;
    }
  },

  // Add a new report with optional images
  async addReport(reportData: Omit<Report, 'id' | 'timestamp' | 'status' | 'images'> & { images?: File[] }) {
    try {
      // Separate images from other data
      const { images, ...reportInfo } = reportData;
      
      const report: Omit<Report, 'id'> = {
        ...reportInfo,
        timestamp: new Date(),
        status: 'open',
        images: [] // Will be updated after image upload
      };
      
      // First, create the report document
      const docRef = await addDoc(collection(db, 'reports'), {
        ...report,
        timestamp: Timestamp.fromDate(report.timestamp)
      });
      
      // If there are images, upload them and update the report
      if (images && images.length > 0) {
        const imageUrls = await this.uploadImages(images, docRef.id);
        
        // Update the report with image URLs
        await updateDoc(doc(db, 'reports', docRef.id), {
          images: imageUrls
        });
        
        report.images = imageUrls;
      }
      
      return { id: docRef.id, ...report };
    } catch (error) {
      console.error('Error adding report:', error);
      throw error;
    }
  },

  // Get all reports (one-time fetch)
  async getReports(): Promise<Report[]> {
    try {
      const q = query(collection(db, 'reports'), orderBy('timestamp', 'desc'));
      const querySnapshot = await getDocs(q);
      const reports: Report[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        reports.push({
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate() || new Date()
        } as Report);
      });
      
      return reports;
    } catch (error) {
      console.error('Error getting reports:', error);
      throw error;
    }
  },

  // Real-time listener for reports/alerts
  subscribeToReports(callback: (reports: Report[]) => void, filters?: {
    status?: Report['status'];
    urgency?: Report['urgency'];
    limit?: number;
  }) {
    try {
      let q = query(collection(db, 'reports'), orderBy('timestamp', 'desc'));
      
      // Apply filters if provided
      if (filters?.status) {
        q = query(q, where('status', '==', filters.status));
      }
      
      if (filters?.urgency) {
        q = query(q, where('urgency', '==', filters.urgency));
      }

      // Set up real-time listener
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const reports: Report[] = [];
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          reports.push({
            id: doc.id,
            ...data,
            timestamp: data.timestamp?.toDate() || new Date()
          } as Report);
        });
        
        // Call the callback with updated reports
        callback(reports);
      }, (error) => {
        console.error('Error in reports subscription:', error);
      });

      // Return unsubscribe function
      return unsubscribe;
    } catch (error) {
      console.error('Error setting up reports subscription:', error);
      throw error;
    }
  },

  // Real-time listener for high-priority alerts only
  subscribeToUrgentAlerts(callback: (alerts: Report[]) => void) {
    try {
      const q = query(
        collection(db, 'reports'),
        where('urgency', '==', 'high'),
        where('status', 'in', ['open', 'in-progress']),
        orderBy('timestamp', 'desc')
      );

      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const alerts: Report[] = [];
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          alerts.push({
            id: doc.id,
            ...data,
            timestamp: data.timestamp?.toDate() || new Date()
          } as Report);
        });
        
        callback(alerts);
      }, (error) => {
        console.error('Error in urgent alerts subscription:', error);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error setting up urgent alerts subscription:', error);
      throw error;
    }
  },

  // Real-time listener for location-based alerts
  subscribeToLocationBasedAlerts(
    userLat: number, 
    userLng: number, 
    radiusKm: number, 
    callback: (alerts: Report[]) => void
  ) {
    try {
      // Note: Firestore doesn't have built-in geo queries for radius
      // This is a simplified version - for production, consider using GeoFirestore
      const q = query(
        collection(db, 'reports'),
        where('status', 'in', ['open', 'in-progress']),
        orderBy('timestamp', 'desc')
      );

      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const alerts: Report[] = [];
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          const report = {
            id: doc.id,
            ...data,
            timestamp: data.timestamp?.toDate() || new Date()
          } as Report;

          // Filter by distance if coordinates are available
          if (report.coordinates) {
            const distance = calculateDistance(
              userLat, userLng,
              report.coordinates.lat, report.coordinates.lng
            );
            
            if (distance <= radiusKm) {
              alerts.push(report);
            }
          } else {
            // Include reports without coordinates for now
            alerts.push(report);
          }
        });
        
        callback(alerts);
      }, (error) => {
        console.error('Error in location-based alerts subscription:', error);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error setting up location-based alerts subscription:', error);
      throw error;
    }
  },

  // Real-time listener for a specific report
  subscribeToReport(reportId: string, callback: (report: Report | null) => void) {
    try {
      const reportRef = doc(db, 'reports', reportId);
      const unsubscribe = onSnapshot(reportRef, (doc) => {
        if (doc.exists()) {
          const data = doc.data();
          callback({
            id: doc.id,
            ...data,
            timestamp: data.timestamp?.toDate() || new Date()
          } as Report);
        } else {
          callback(null);
        }
      }, (error) => {
        console.error('Error in report subscription:', error);
      });
      
      return unsubscribe;
    } catch (error) {
      console.error('Error setting up report subscription:', error);
      throw error;
    }
  },

  // Update report status
  async updateReportStatus(reportId: string, status: Report['status']) {
    try {
      const reportRef = doc(db, 'reports', reportId);
      await updateDoc(reportRef, {
        status,
        updatedAt: Timestamp.fromDate(new Date())
      });
    } catch (error) {
      console.error('Error updating report status:', error);
      throw error;
    }
  },

  // Vote on a report (users can upvote reports made by others)
  async voteOnReport(reportId: string, userId: string) {
    try {
      const reportRef = doc(db, 'reports', reportId);
      const snap = await getDoc(reportRef);
      if (!snap.exists()) throw new Error('Report not found');

      const data = snap.data() as any;
      const voters: string[] = data.voters || [];
      if (voters.includes(userId)) {
        // Already voted
        return { alreadyVoted: true };
      }

      // Add voter and increment votes
      await updateDoc(reportRef, {
        voters: arrayUnion(userId),
        votes: increment(1)
      } as any);

      return { alreadyVoted: false };
    } catch (error) {
      console.error('Error voting on report:', error);
      throw error;
    }
  },

  // Get reports by urgency
  async getReportsByUrgency(urgency: Report['urgency']): Promise<Report[]> {
    try {
      const q = query(
        collection(db, 'reports'), 
        where('urgency', '==', urgency),
        orderBy('timestamp', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const reports: Report[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        reports.push({
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate() || new Date()
        } as Report);
      });
      
      return reports;
    } catch (error) {
      console.error('Error getting reports by urgency:', error);
      throw error;
    }
  },

  // Get reports by status
  async getReportsByStatus(status: Report['status']): Promise<Report[]> {
    try {
      const q = query(
        collection(db, 'reports'), 
        where('status', '==', status),
        orderBy('timestamp', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const reports: Report[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        reports.push({
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate() || new Date()
        } as Report);
      });
      
      return reports;
    } catch (error) {
      console.error('Error getting reports by status:', error);
      throw error;
    }
  }
};

// User profile service
export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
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

export const userService = {
  // Save user profile
  async saveProfile(userId: string, profileData: Omit<UserProfile, 'id'>) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...profileData,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error saving user profile:', error);
      throw error;
    }
  },

  // Get user profile
  async getProfile(userId: string): Promise<UserProfile | null> {
    try {
      // In a real implementation, you would fetch from Firestore
      // For now, return mock data
      return {
        id: userId,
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
      };
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  }
};

// Utility functions
export const utils = {
  // Convert address to coordinates (placeholder - would use geocoding service)
  async getCoordinatesFromAddress(address: string): Promise<{ lat: number; lng: number } | null> {
    try {
      // In a real implementation, you would use Google Geocoding API or similar
      // For now, return mock coordinates
      return {
        lat: 40.7128 + Math.random() * 0.1 - 0.05,
        lng: -74.0060 + Math.random() * 0.1 - 0.05
      };
    } catch (error) {
      console.error('Error geocoding address:', error);
      return null;
    }
  },

  // Calculate distance between two coordinates
  calculateDistance(
    lat1: number, 
    lon1: number, 
    lat2: number, 
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  },

  toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
};

export default app;
