import React, { useState, useRef } from 'react';
import { VoiceInput } from './VoiceInput';
import { Button } from './ui/Button';
import { Icon } from './ui/Icon';

interface ReportData {
  type: string;
  description: string;
  location: string;
  urgency: 'low' | 'medium' | 'high';
  images?: File[];
}

interface ReportFormProps {
  onSubmit: (data: ReportData) => void;
}

export const ReportForm: React.FC<ReportFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState<ReportData>({
    type: '',
    description: '',
    location: '',
    urgency: 'medium',
    images: [],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleVoiceTranscript = (transcript: string) => {
    setFormData(prev => ({ ...prev, description: transcript }));
  };

  // Image handling functions
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Limit to 5 images
    const newImages = [...selectedImages, ...files].slice(0, 5);
    setSelectedImages(newImages);
    setFormData(prev => ({ ...prev, images: newImages }));

    // Create previews
    const newPreviews = [...imagePreviews];
    files.forEach((file, index) => {
      if (newPreviews.length < 5) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setImagePreviews(prev => [...prev, result].slice(0, 5));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeImage = (index: number) => {
    const newImages = selectedImages.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setSelectedImages(newImages);
    setImagePreviews(newPreviews);
    setFormData(prev => ({ ...prev, images: newImages }));
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, // Use back camera on mobile
        audio: false
      });
      setCameraStream(stream);
      setShowCamera(true);
      
      // Set video stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        
        // Convert canvas to blob
        canvas.toBlob((blob) => {
          if (blob && selectedImages.length < 5) {
            const file = new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
            const newImages = [...selectedImages, file];
            setSelectedImages(newImages);
            setFormData(prev => ({ ...prev, images: newImages }));
            
            // Add preview
            const reader = new FileReader();
            reader.onload = (e) => {
              const result = e.target?.result as string;
              setImagePreviews(prev => [...prev, result]);
            };
            reader.readAsDataURL(file);
          }
        }, 'image/jpeg', 0.8);
      }
    }
    stopCamera();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.type || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      // Reset form after successful submission
      setFormData({
        type: '',
        description: '',
        location: '',
        urgency: 'medium',
        images: [],
      });
      setSelectedImages([]);
      setImagePreviews([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      alert('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const reportTypes = [
    // Emergency Services
    'Police Emergency',
    'Fire Brigade Emergency', 
    'Ambulance Emergency',
    'Disaster Management Emergency',
    'Traffic Police',
    'Women Helpline',
    'Child Helpline',
    'Tourist Helpline',
    
    // Infrastructure & Safety
    'Traffic Accident',
    'Road Damage',
    'Power Outage',
    'Water Supply Issue',
    'Gas Leak',
    'Building Collapse Risk',
    'Public Safety Concern',
    'Street Light Failure',
    
    // Health & Environment
    'Medical Emergency',
    'Disease Outbreak',
    'Environmental Hazard',
    'Air Pollution',
    'Water Contamination',
    'Noise Pollution',
    'Waste Management Issue',
    
    // Crime & Security
    'Crime Report',
    'Domestic Violence',
    'Cyber Crime',
    'Anti-Social Activity',
    'Missing Person',
    
    // Public Services
    'Public Transport Issue',
    'Government Service Issue',
    'Election Related',
    'Corruption Report',
    'RTI Related',
    
    // Community
    'Community Event',
    'Religious Event Issue',
    'Festival Related',
    'Market/Shop Issue',
    'Educational Emergency',
    
    // Others
    'Natural Disaster',
    'Animal Related Emergency',
    'Food Safety Issue',
    'Other'
  ];

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-4 md:space-y-6 pb-20 md:pb-6">
      {/* Emergency Notice */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-3 md:p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-xs md:text-sm font-medium text-red-800">
              🚨 For immediate emergencies, call directly:
            </h3>
            <div className="mt-2 text-xs md:text-sm text-red-700">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 md:gap-4">
                <Button
                  type="button"
                  onClick={() => window.location.href = 'tel:100'}
                  variant="danger"
                  size="sm"
                  fullWidth
                >
                  📞 Police: 100
                </Button>
                <Button
                  type="button"
                  onClick={() => window.location.href = 'tel:101'}
                  variant="danger"
                  size="sm"
                  fullWidth
                >
                  🔥 Fire: 101
                </Button>
                <Button
                  type="button"
                  onClick={() => window.location.href = 'tel:102'}
                  variant="danger"
                  size="sm"
                  fullWidth
                >
                  🚑 Ambulance: 102
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Form */}
      <div className="bg-white rounded-lg shadow-lg p-4 md:p-6">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4 md:mb-6">Submit a Report</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
        {/* Report Type */}
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
            Report Type *
          </label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleInputChange}
            className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base text-gray-900 bg-white"
            required
          >
            <option value="">Select a type</option>
            {reportTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Location */}
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
            Location
          </label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            placeholder="Enter location or address"
            className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base text-gray-900 bg-white"
          />
        </div>

        {/* Description with Voice Input */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe the issue or incident..."
            rows={4}
            className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base resize-none text-gray-900 bg-white"
            required
          />
          
          <div className="mt-3 md:mt-4">
            <p className="text-xs md:text-sm text-gray-600 mb-2">Or use voice input:</p>
            <VoiceInput onTranscript={handleVoiceTranscript} />
          </div>
        </div>

        {/* Image Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Add Photos (Optional)
          </label>
          <p className="text-xs text-gray-500 mb-3">
            Upload up to 5 photos to help document the incident. Photos will help authorities understand the situation better.
          </p>
          
          {/* Upload Buttons */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            {/* Camera Button */}
            <button
              type="button"
              onClick={startCamera}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors group"
            >
              <div className="text-center">
                <svg className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-sm text-gray-600 group-hover:text-blue-600">Take Photo</span>
              </div>
            </button>

            {/* Gallery Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors group"
            >
              <div className="text-center">
                <svg className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm text-gray-600 group-hover:text-blue-600">Choose from Gallery</span>
              </div>
            </button>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageSelect}
            className="hidden"
          />

          {/* Camera Modal */}
          {showCamera && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg p-4 max-w-md w-full">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Take a Photo</h3>
                  <p className="text-sm text-gray-600">Position the camera and tap capture</p>
                </div>
                
                <div className="relative mb-4">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-64 object-cover rounded-lg bg-gray-200"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                </div>
                
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    📸 Capture
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg hover:bg-gray-600 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Image Previews */}
          {imagePreviews.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                Selected Photos ({imagePreviews.length}/5)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              {imagePreviews.length >= 5 && (
                <p className="text-xs text-orange-600 mt-2">
                  Maximum 5 photos allowed. Remove some to add more.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Urgency */}
        <div>
          <label htmlFor="urgency" className="block text-sm font-medium text-gray-700 mb-2">
            Urgency Level
          </label>
          <select
            id="urgency"
            name="urgency"
            value={formData.urgency}
            onChange={handleInputChange}
            className="w-full px-3 py-3 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base text-gray-900 bg-white"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={isSubmitting}
            loading={isSubmitting}
            loadingText="Submitting..."
            variant="primary"
          >
            Submit Report
          </Button>
        </div>
      </form>
      </div>
    </div>
  );
};
