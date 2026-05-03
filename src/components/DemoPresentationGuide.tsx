import React, { useState } from 'react';
import { DEMO_PRESENTATION_TIPS } from '../config/demo';

export const DemoPresentationGuide: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTip, setCurrentTip] = useState(0);

  const nextTip = () => {
    setCurrentTip((prev) => (prev + 1) % DEMO_PRESENTATION_TIPS.length);
  };

  const prevTip = () => {
    setCurrentTip((prev) => (prev - 1 + DEMO_PRESENTATION_TIPS.length) % DEMO_PRESENTATION_TIPS.length);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-20 left-4 bg-green-600 hover:bg-green-700 text-white p-2 rounded-full shadow-lg z-50 transition-all duration-200"
        title="Presentation Guide"
      >
        📋
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed top-32 left-4 w-80 bg-white rounded-lg shadow-xl z-50">
            <div className="p-4 border-b bg-green-600 text-white rounded-t-lg">
              <h3 className="font-bold text-lg">📋 Presentation Guide</h3>
              <p className="text-green-100 text-sm">Hackathon Demo Tips</p>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-500">
                    Tip {currentTip + 1} of {DEMO_PRESENTATION_TIPS.length}
                  </span>
                  <div className="flex space-x-1">
                    <button
                      onClick={prevTip}
                      className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600"
                    >
                      ←
                    </button>
                    <button
                      onClick={nextTip}
                      className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600"
                    >
                      →
                    </button>
                  </div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-400">
                  <p className="text-green-800 font-medium">
                    {DEMO_PRESENTATION_TIPS[currentTip]}
                  </p>
                </div>
              </div>

              {/* Quick Demo Flow */}
              <div className="mb-4">
                <h4 className="font-semibold text-sm text-gray-700 mb-2">🚀 Quick Demo Flow</h4>
                <ol className="text-sm text-gray-600 space-y-1">
                  <li>1. Show flood scenario with citizen report</li>
                  <li>2. Demonstrate real-time zone alerts</li>
                  <li>3. Switch to responder view</li>
                  <li>4. Highlight community collaboration</li>
                  <li>5. Show impact statistics</li>
                </ol>
              </div>

              {/* Key Talking Points */}
              <div className="mb-4">
                <h4 className="font-semibold text-sm text-gray-700 mb-2">💡 Key Talking Points</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• "Traditional emergency response takes hours"</li>
                  <li>• "Civia reduces response time to minutes"</li>
                  <li>• "Every citizen becomes a civic superhero"</li>
                  <li>• "Real-time collaboration saves lives"</li>
                </ul>
              </div>

              {/* Demo Statistics */}
              <div className="bg-blue-50 p-3 rounded-lg">
                <h4 className="font-semibold text-sm text-blue-700 mb-2">📊 Demo Stats to Mention</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-blue-600">
                  <div>• 1200+ reports</div>
                  <div>• 4.2min response</div>
                  <div>• 87% engagement</div>
                  <div>• 34% growth</div>
                </div>
              </div>
            </div>

            <div className="p-3 border-t bg-gray-50 rounded-b-lg">
              <button
                onClick={() => setIsOpen(false)}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
              >
                Ready to Present! 🎯
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default DemoPresentationGuide;
