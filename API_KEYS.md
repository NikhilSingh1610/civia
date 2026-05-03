# 🔑 Civia API Keys Guide

## 📍 **Where to Find All API Keys**

### **1. Environment Variables (.env file)**
```bash
# Location: /civia/.env
# This is the main file where all API keys are stored
```

### **2. Firebase Configuration**
Your Firebase keys are used in: `src/utils/firebase.ts`

**Where to get Firebase keys:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create a new one)
3. Click ⚙️ **Project Settings**
4. Scroll down to **Your apps** section
5. Click on **Firebase SDK snippet** > **Config**
6. Copy all the values to your `.env` file

**Required Firebase APIs:**
- ✅ Firestore Database (for real-time alerts)
- ✅ Authentication (if using Firebase Auth)
- ✅ Cloud Storage (for file uploads)

### **3. Google Maps API**
Your Google Maps key is used in: `src/components/MapView.tsx`

**Where to get Google Maps API key:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Go to **APIs & Services** > **Credentials**
4. Click **+ CREATE CREDENTIALS** > **API key**
5. Copy the key to your `.env` file

**Required Google APIs to Enable:**
- ✅ Maps JavaScript API
- ✅ Geocoding API
- ✅ Places API (optional, for location search)

## 🛠️ **Setup Instructions**

### **Step 1: Copy Environment Template**
```bash
cp .env.template .env
```

### **Step 2: Fill in Your API Keys**
Edit the `.env` file and replace placeholder values:

```env
# Replace these with your actual keys
VITE_FIREBASE_API_KEY=AIzaSyB...your-actual-key
VITE_GOOGLE_MAPS_API_KEY=AIzaSyC...your-actual-key
```

### **Step 3: Verify Setup**
Run your app to test if keys are working:
```bash
npm run dev
```

## 🔒 **Security Best Practices**

### **✅ DO:**
- Keep `.env` file in `.gitignore`
- Use different keys for development/production
- Restrict API keys to specific domains
- Monitor API usage in cloud consoles
- Rotate keys periodically

### **❌ DON'T:**
- Commit `.env` to version control
- Share API keys in chat/email
- Use production keys in development
- Hardcode keys in source code

## 🧪 **Testing Your Keys**

### **Firebase Test:**
1. Open browser dev tools
2. Go to **Network** tab
3. Submit a report in your app
4. Look for successful Firestore requests

### **Google Maps Test:**
1. Navigate to a page with MapView
2. Check if map loads properly
3. Look for console errors related to API keys

## 🚨 **Troubleshooting**

### **Common Issues:**

**Firebase "Permission denied":**
- Check Firestore security rules
- Verify project ID matches

**Google Maps "RefererNotAllowedMapError":**
- Add your domain to API key restrictions
- Check if Maps JavaScript API is enabled

**Environment variables not loading:**
- Ensure file is named exactly `.env`
- Restart your development server
- Check for typos in variable names (must start with `VITE_`)

## 📱 **API Key Usage in App**

| Service | Used In | Purpose |
|---------|---------|---------|
| Firebase | `firebase.ts` | Real-time database, authentication |
| Google Maps | `MapView.tsx` | Interactive maps, location services |
| Dev Mode | `dev.ts` | Development-only features |

## 🔄 **Key Rotation Schedule**

**Recommended:**
- **Development keys:** Every 3 months
- **Production keys:** Every 6 months
- **After security incidents:** Immediately

## 📞 **Support**

If you need help getting API keys:
1. **Firebase:** [Firebase Support](https://firebase.google.com/support)
2. **Google Maps:** [Google Maps Platform Support](https://developers.google.com/maps/support)
3. **General:** Check the project's GitHub issues

---
*Last updated: July 29, 2025*
