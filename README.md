# Civia - Civic Engagement Platform

Civia is a modern civic engagement platform that allows citizens to report issues, stay informed about community alerts, and participate in local governance. Built with React, TypeScript, and Firebase.

## Features

### 🎤 Voice Input
- Voice-to-text reporting using the Web Speech API
- Hands-free issue reporting for convenience and accessibility

### 📱 Responsive Design
- Mobile-first design with Tailwind CSS
- Works seamlessly on desktop, tablet, and mobile devices

### 🗺️ Interactive Maps
- Real-time visualization of reported issues
- Google Maps integration for location-based reporting

### 🚨 Alert System
- Community alerts with urgency levels
- Filtering and search capabilities
- Status tracking (Open, In Progress, Resolved)

### 👤 User Profiles
- Customizable notification preferences
- Alert filtering by category and proximity
- Personal reporting history

## Tech Stack

- **Frontend**: React 19 with TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router v7
- **Maps**: Google Maps API with @react-google-maps/api
- **Backend**: Firebase (Firestore, Auth, Storage)
- **Build Tool**: Vite
- **Speech Recognition**: Web Speech API

## Project Structure

```
civia/
├── public/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx           # Navigation component
│   │   ├── VoiceInput.tsx       # Voice recording component
│   │   ├── ReportForm.tsx       # Report submission form
│   │   ├── AlertCard.tsx        # Alert display component
│   │   └── MapView.tsx          # Google Maps integration
│   ├── pages/
│   │   ├── Home.tsx             # Dashboard and overview
│   │   ├── Report.tsx           # Report submission page
│   │   ├── Alerts.tsx           # Community alerts page
│   │   └── Profile.tsx          # User profile and settings
│   ├── hooks/
│   │   └── useSpeechRecognition.ts  # Custom hook for voice input
│   ├── utils/
│   │   └── firebase.ts          # Firebase configuration and services
│   ├── App.tsx                  # Main application component
│   └── main.tsx                 # Application entry point
├── tailwind.config.js
├── index.html
├── package.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Firebase project
- Google Maps API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd civia
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Firebase and Google Maps credentials:
   ```env
   VITE_FIREBASE_API_KEY=your-firebase-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
   VITE_FIREBASE_APP_ID=your-app-id
   VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
   VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
   ```

4. **Configure Firebase**
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Firestore Database
   - Enable Authentication (optional)
   - Get your configuration details and add them to `.env`

5. **Set up Google Maps API**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Enable the Maps JavaScript API
   - Create an API key and add it to `.env`

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to `http://localhost:3000` to see the application.

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the project for production
- `npm run preview` - Preview the production build locally

## Features in Detail

### Voice Input
The VoiceInput component uses the Web Speech API to convert speech to text. It includes:
- Real-time transcription
- Visual feedback during recording
- Fallback for unsupported browsers

### Report Management
Users can submit reports with:
- Multiple report types (Traffic, Safety, Infrastructure, etc.)
- Location information
- Urgency levels (Low, Medium, High)
- Voice or text descriptions

### Alert System
Community alerts feature:
- Real-time updates
- Status tracking
- Filtering by urgency, status, and category
- Search functionality

### User Preferences
Customizable settings for:
- Notification preferences (Email, SMS, Push)
- Alert categories of interest
- Geographic radius for alerts
- Urgency level filtering

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Browser Support

- Chrome 25+ (full support including speech recognition)
- Firefox 44+ (limited speech recognition support)
- Safari 14.1+ (limited speech recognition support)
- Edge 79+ (full support including speech recognition)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with [React](https://reactjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Maps powered by [Google Maps API](https://developers.google.com/maps)
- Backend services by [Firebase](https://firebase.google.com/)
- Icons from [Heroicons](https://heroicons.com/)
