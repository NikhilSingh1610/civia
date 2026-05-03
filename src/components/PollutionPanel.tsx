import React, { useEffect, useState } from 'react';

type AQICategory = 'Good' | 'Moderate' | 'Unhealthy for Sensitive' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';

// Convert PM2.5 (µg/m3) to EPA AQI using breakpoints
const pm25ToAQI = (pm25: number): number => {
  const breakpoints = [
    { cLo: 0.0, cHi: 12.0, iLo: 0, iHi: 50 },
    { cLo: 12.1, cHi: 35.4, iLo: 51, iHi: 100 },
    { cLo: 35.5, cHi: 55.4, iLo: 101, iHi: 150 },
    { cLo: 55.5, cHi: 150.4, iLo: 151, iHi: 200 },
    { cLo: 150.5, cHi: 250.4, iLo: 201, iHi: 300 },
    { cLo: 250.5, cHi: 350.4, iLo: 301, iHi: 400 },
    { cLo: 350.5, cHi: 500.4, iLo: 401, iHi: 500 }
  ];

  for (const bp of breakpoints) {
    if (pm25 >= bp.cLo && pm25 <= bp.cHi) {
      const a = (bp.iHi - bp.iLo) / (bp.cHi - bp.cLo);
      const b = bp.iLo - a * bp.cLo;
      return Math.round(a * pm25 + b);
    }
  }
  // If out of range, clamp
  if (pm25 > 500.4) return 500;
  return 0;
};

const aqiCategory = (aqi: number): { category: AQICategory; colorClass: string; message: string } => {
  if (aqi <= 50) return { category: 'Good', colorClass: 'from-green-400 to-green-600', message: 'Air quality is considered satisfactory, and air pollution poses little or no risk.' };
  if (aqi <= 100) return { category: 'Moderate', colorClass: 'from-yellow-300 to-yellow-500', message: 'Air quality is acceptable; however, there may be a moderate health concern for a very small number of people.' };
  if (aqi <= 150) return { category: 'Unhealthy for Sensitive', colorClass: 'from-orange-400 to-orange-600', message: 'Members of sensitive groups may experience health effects. The general public is not likely to be affected.' };
  if (aqi <= 200) return { category: 'Unhealthy', colorClass: 'from-red-400 to-red-600', message: 'Everyone may begin to experience health effects; members of sensitive groups may experience more serious effects.' };
  if (aqi <= 300) return { category: 'Very Unhealthy', colorClass: 'from-purple-500 to-purple-700', message: 'Health alert: everyone may experience more serious health effects.' };
  return { category: 'Hazardous', colorClass: 'from-pink-600 to-pink-800', message: 'Health warnings of emergency conditions. The entire population is more likely to be affected.' };
};

export const PollutionPanel: React.FC = () => {
  const [pm25, setPm25] = useState<number | null>(null);
  const [locationName, setLocationName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchForCoords = async (lat: number, lon: number) => {
      try {
        const key = import.meta.env.VITE_OPENWEATHER_API_KEY;

        // If OpenWeather key provided, use their Air Pollution API (more consistent coverage)
        if (key) {
          const owUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${key}`;
          const res = await fetch(owUrl);
          if (!res.ok) throw new Error('Failed to fetch air quality (OpenWeather)');
          const data = await res.json();
          const entry = data?.list?.[0];
          const pm = entry?.components?.pm2_5;
          if (typeof pm === 'number') {
            setPm25(pm);
            setLocationName(entry?.components ? `${entry?.main?.aqi ? 'OpenWeather' : 'OpenWeather Station'}` : `${lat.toFixed(2)}, ${lon.toFixed(2)}`);
            setError(null);
            return;
          }
          // fallback to OpenAQ if OpenWeather didn't provide pm2_5
        }

        // Fallback: OpenAQ lookup (no key required)
        const url = `https://api.openaq.org/v2/latest?coordinates=${lat},${lon}&radius=10000&parameter=pm25&limit=1`;
        const res2 = await fetch(url);
        if (!res2.ok) throw new Error('Failed to fetch air quality (OpenAQ)');
        const data2 = await res2.json();
        const result = data2?.results?.[0];
        if (result && result.measurements && result.measurements.length > 0) {
          const m = result.measurements.find((x: any) => x.parameter === 'pm25');
          if (m && typeof m.value === 'number') {
            setPm25(m.value);
            setLocationName(result.location || result.city || `${lat.toFixed(2)}, ${lon.toFixed(2)}`);
            setError(null);
            return;
          }
        }

        throw new Error('No PM2.5 data nearby');
      } catch (err: any) {
        setError(err.message || 'Error fetching air quality');
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchForCoords(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          // Fallback to Mumbai
          fetchForCoords(19.0760, 72.8777);
        },
        { timeout: 8000 }
      );
    } else {
      fetchForCoords(19.0760, 72.8777);
    }
  }, []);

  const renderGauge = (aqi: number) => {
    // Map AQI 0..500 to angle -120..120 (degrees)
    const angle = Math.max(-120, Math.min(120, ((aqi / 500) * 240) - 120));

    return (
      <div className="flex items-center space-x-4">
        <svg width="140" height="80" viewBox="0 0 140 80" className="overflow-visible">
          <defs>
            <linearGradient id="g1" x1="0%" x2="100%">
              <stop offset="0%" stopColor="#16a34a" />
              <stop offset="25%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="75%" stopColor="#ef4444" />
              <stop offset="90%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#be185d" />
            </linearGradient>
          </defs>
          {/* background arc */}
          <path d="M10 70 A60 60 0 0 1 130 70" fill="none" stroke="#e5e7eb" strokeWidth="14" strokeLinecap="round" />
          {/* colored arc overlay (same path, stroke with gradient) */}
          <path d="M10 70 A60 60 0 0 1 130 70" fill="none" stroke="url(#g1)" strokeWidth="12" strokeLinecap="round" strokeDasharray="377" strokeDashoffset="0" opacity="0.95" />
          {/* center pivot */}
          <g transform={`translate(70,70)`}> 
            <line x1="0" y1="0" x2="0" y2="-52" stroke="#111827" strokeWidth="3" transform={`rotate(${angle})`} strokeLinecap="round" />
            <circle cx="0" cy="0" r="4" fill="#111827" />
          </g>
        </svg>
        <div className="text-center">
          <div className="text-2xl font-bold">{aqi}</div>
          <div className="text-xs text-gray-500">US AQI</div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (loading) return <div className="text-sm text-gray-500">Detecting air quality...</div>;
    if (error) return <div className="text-sm text-red-600">{error}</div>;
    if (pm25 === null) return <div className="text-sm text-gray-500">No data</div>;

    const aqi = pm25ToAQI(pm25);
    const cat = aqiCategory(aqi);

    return (
      <div>
        <div className="flex items-center justify-between">
          <div>
            <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${cat.colorClass} text-white`}>
              {cat.category}
            </div>
            <div className="text-sm text-gray-600 mt-2">PM2.5: <span className="font-medium text-gray-800">{pm25.toFixed(1)} µg/m³</span></div>
            <div className="text-xs text-gray-500">{locationName}</div>
          </div>

          {renderGauge(aqi)}
        </div>

        <div className="mt-3 text-xs text-gray-700">
          <strong>Health message:</strong> {cat.message}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-2">Air Quality (US AQI)</h3>
      {renderContent()}
    </div>
  );
};

export default PollutionPanel;
