import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ReportForm } from '../components/ReportForm';
import { reportService } from '../utils/aws';

interface ReportData {
  type: string;
  description: string;
  location: string;
  urgency: 'low' | 'medium' | 'high';
  images?: File[];
}

export const Report: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleReportSubmit = async (data: ReportData) => {
    try {
      console.log('Submitting report:', data);
      
      // Submit to the AWS backend with image upload
      const result = await reportService.addReport(data);
      console.log('Report submitted successfully:', result);
      
      setIsSubmitted(true);

      // Redirect to alerts page after 3 seconds to see the new report
      setTimeout(() => {
        navigate('/alerts');
      }, 3000);
    } catch (error) {
      console.error('Error submitting report:', error);
      throw error; // Re-throw to let the form handle the error
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Report Submitted!</h2>
            <p className="text-gray-600 mb-6">
              Thank you for reporting this issue. Your report has been received and will be reviewed by the appropriate authorities.
            </p>
            <p className="text-sm text-gray-500">
              Redirecting to home page in 3 seconds...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold">Submit a Report</h1>
          <p className="mt-2 text-blue-100">
            Help improve your community by reporting issues that need attention.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Report Form */}
          <div className="lg:col-span-2">
            <ReportForm onSubmit={handleReportSubmit} />
          </div>

          {/* Sidebar with tips and info */}
          <div className="space-y-6">
            {/* Reporting Tips */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Reporting Tips</h3>
              <ul className="space-y-3 text-sm text-gray-600">
                <li className="flex items-start">
                  <svg className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Be specific about the location and nature of the issue
                </li>
                <li className="flex items-start">
                  <svg className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Use voice input for quick and convenient reporting
                </li>
                <li className="flex items-start">
                  <svg className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Select the appropriate urgency level
                </li>
                <li className="flex items-start">
                  <svg className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Include any relevant details that might help with resolution
                </li>
              </ul>
            </div>

            {/* Report Types */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Common Report Types</h3>
              <div className="space-y-3">
                {[
                  { type: 'Traffic Accident', icon: '🚗', description: 'Vehicle accidents or traffic disruptions' },
                  { type: 'Road Damage', icon: '🕳️', description: 'Potholes, damaged pavement, or road hazards' },
                  { type: 'Public Safety', icon: '⚠️', description: 'Safety concerns or hazardous conditions' },
                  { type: 'Infrastructure', icon: '🏗️', description: 'Damaged or malfunctioning public infrastructure' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-2xl mr-3">{item.icon}</span>
                    <div>
                      <p className="font-medium text-gray-800">{item.type}</p>
                      <p className="text-xs text-gray-600">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Notice */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <div className="flex items-center mb-2">
                <svg className="w-5 h-5 text-red-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <h3 className="text-sm font-semibold text-red-800">Emergency Notice</h3>
              </div>
              <p className="text-sm text-red-700">
                For life-threatening emergencies, please call 911 immediately. This reporting system is for non-emergency civic issues only.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
