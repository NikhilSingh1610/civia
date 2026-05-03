/**
 * AWS Shim - Replaces Firebase with AWS-backed services
 * Exports the same API as src/utils/firebase.ts so minimal frontend changes needed
 * 
 * Uses:
 * - S3 for image storage (via pre-signed URLs)
 * - DynamoDB for data (via backend REST API)
 */

import axios, { AxiosInstance } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const toReportArray = (payload: unknown): Report[] => {
  if (!Array.isArray(payload)) {
    return [];
  }
  return payload.map((item: any) => ({
    ...item,
    timestamp: new Date(item.timestamp)
  }));
};

// Create axios instance with auth token injection
const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Inject JWT token if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('awsAuthToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Report interface (matches Firebase version)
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
  images?: string[];
  votes?: number;
  voters?: string[];
}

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

/**
 * Report Service - CRUD and real-time operations
 */
export const reportService = {
  /**
   * Upload images to S3 via pre-signed URLs
   */
  async uploadImages(images: File[], reportId: string): Promise<string[]> {
    try {
      const uploadPromises = images.map(async (image, index) => {
        // Get presigned URL from backend
        const presignRes = await apiClient.post('/presign-upload', {
          reportId,
          filename: `${index}_${image.name}`,
          contentType: image.type
        });

        const { url, key } = presignRes.data;

        // Upload to S3 directly using presigned URL
        await axios.put(url, image, {
          headers: {
            'Content-Type': image.type
          }
        });

        return key; // Return S3 key, not full URL
      });

      const keys = await Promise.all(uploadPromises);
      return keys;
    } catch (error) {
      console.error('Error uploading images:', error);
      throw error;
    }
  },

  /**
   * Add a new report
   */
  async addReport(
    reportData: Omit<Report, 'id' | 'timestamp' | 'status' | 'images'> & { images?: File[] }
  ) {
    try {
      const { images, ...reportInfo } = reportData;

      // Upload images first if provided
      let imageKeys: string[] = [];
      if (images && images.length > 0) {
        // Create temp report ID for image folder
        const tempId = `temp_${Date.now()}`;
        imageKeys = await this.uploadImages(images, tempId);
      }

      // Create report in database
      const response = await apiClient.post('/reports', {
        ...reportInfo,
        timestamp: new Date().toISOString(),
        status: 'open',
        images: imageKeys
      });

      return {
        id: response.data.id,
        ...reportInfo,
        timestamp: new Date(response.data.timestamp),
        status: 'open',
        images: imageKeys
      };
    } catch (error) {
      console.error('Error adding report:', error);
      throw error;
    }
  },

  /**
   * Get all reports (one-time fetch)
   */
  async getReports(): Promise<Report[]> {
    try {
      const response = await apiClient.get('/reports');
      return toReportArray(response.data);
    } catch (error) {
      console.error('Error getting reports:', error);
      throw error;
    }
  },

  /**
   * Real-time listener stub - returns unsubscribe function
   * For production, implement WebSocket/AppSync subscriptions
   */
  subscribeToReports(
    callback: (reports: Report[]) => void,
    filters?: {
      status?: Report['status'];
      urgency?: Report['urgency'];
      limit?: number;
    }
  ): () => void {
    // Simple polling implementation (not ideal for production)
    const pollInterval = setInterval(async () => {
      try {
        const queryParams = new URLSearchParams();
        if (filters?.status) queryParams.append('status', filters.status);
        if (filters?.urgency) queryParams.append('urgency', filters.urgency);
        if (filters?.limit) queryParams.append('limit', filters.limit.toString());

        const response = await apiClient.get(`/reports?${queryParams}`);
        const reports = toReportArray(response.data);
        callback(reports);
      } catch (error) {
        console.error('Error fetching reports:', error);
      }
    }, 5000); // Poll every 5 seconds

    // Return unsubscribe function
    return () => clearInterval(pollInterval);
  },

  /**
   * Subscribe to urgent alerts only
   */
  subscribeToUrgentAlerts(callback: (alerts: Report[]) => void): () => void {
    return this.subscribeToReports(callback, { urgency: 'high', status: 'open' });
  },

  /**
   * Subscribe to location-based alerts
   */
  subscribeToLocationBasedAlerts(
    userLat: number,
    userLng: number,
    radiusKm: number,
    callback: (alerts: Report[]) => void
  ): () => void {
    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
      const R = 6371;
      const dLat = (lat2 - lat1) * (Math.PI / 180);
      const dLon = (lon2 - lon1) * (Math.PI / 180);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    return this.subscribeToReports((reports) => {
      const filtered = reports.filter((r) => {
        if (!r.coordinates) return true;
        const dist = calculateDistance(userLat, userLng, r.coordinates.lat, r.coordinates.lng);
        return dist <= radiusKm;
      });
      callback(filtered);
    });
  },

  /**
   * Subscribe to a specific report
   */
  subscribeToReport(reportId: string, callback: (report: Report | null) => void): () => void {
    const pollInterval = setInterval(async () => {
      try {
        const response = await apiClient.get(`/reports/${reportId}`);
        callback({
          ...response.data,
          timestamp: new Date(response.data.timestamp)
        });
      } catch (error) {
        console.error(`Error fetching report ${reportId}:`, error);
        callback(null);
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  },

  /**
   * Update report status
   */
  async updateReportStatus(reportId: string, status: Report['status']) {
    try {
      await apiClient.put(`/admin/reports/${reportId}/status`, { status });
    } catch (error) {
      console.error('Error updating report status:', error);
      throw error;
    }
  },

  /**
   * Vote on a report
   */
  async voteOnReport(reportId: string, userId: string) {
    try {
      const response = await apiClient.post(`/reports/${reportId}/vote`);
      return response.data;
    } catch (error) {
      console.error('Error voting on report:', error);
      throw error;
    }
  },

  /**
   * Get reports by urgency
   */
  async getReportsByUrgency(urgency: Report['urgency']): Promise<Report[]> {
    try {
      const response = await apiClient.get('/reports', {
        params: { urgency }
      });
      return toReportArray(response.data);
    } catch (error) {
      console.error('Error getting reports by urgency:', error);
      throw error;
    }
  },

  /**
   * Get reports by status
   */
  async getReportsByStatus(status: Report['status']): Promise<Report[]> {
    try {
      const response = await apiClient.get('/reports', {
        params: { status }
      });
      return toReportArray(response.data);
    } catch (error) {
      console.error('Error getting reports by status:', error);
      throw error;
    }
  }
};

/**
 * User Service
 */
export const userService = {
  /**
   * Save user profile
   */
  async saveProfile(userId: string, profileData: Omit<UserProfile, 'id'>) {
    try {
      await apiClient.put('/users/profile', profileData);
    } catch (error) {
      console.error('Error saving user profile:', error);
      throw error;
    }
  },

  /**
   * Get user profile
   */
  async getProfile(userId: string): Promise<UserProfile | null> {
    try {
      const response = await apiClient.get('/users/profile');
      return response.data;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }
};

/**
 * Utility functions
 */
export const utils = {
  /**
   * Convert address to coordinates (geocoding)
   */
  async getCoordinatesFromAddress(address: string): Promise<{ lat: number; lng: number } | null> {
    try {
      // In production, use Google Maps API or similar
      return {
        lat: 40.7128 + Math.random() * 0.1 - 0.05,
        lng: -74.0060 + Math.random() * 0.1 - 0.05
      };
    } catch (error) {
      console.error('Error geocoding address:', error);
      return null;
    }
  },

  /**
   * Calculate distance between two coordinates
   */
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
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

export default {
  reportService,
  userService,
  utils
};
