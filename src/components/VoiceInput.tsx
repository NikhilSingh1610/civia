import React, { useState } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  placeholder?: string;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({ onTranscript, placeholder = "Speak to report..." }) => {
  const [isListening, setIsListening] = useState(false);
  const { startListening, stopListening, transcript, isSupported } = useSpeechRecognition();

  const handleStartListening = () => {
    setIsListening(true);
    startListening();
  };

  const handleStopListening = () => {
    setIsListening(false);
    stopListening();
    if (transcript) {
      onTranscript(transcript);
    }
  };

  if (!isSupported) {
    return (
      <div className="text-red-500 text-sm">
        Speech recognition is not supported in your browser.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-3 md:space-y-4">
      <button
        onClick={isListening ? handleStopListening : handleStartListening}
        className={`p-3 md:p-4 rounded-full ${
          isListening 
            ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
            : 'bg-blue-500 hover:bg-blue-600'
        } text-white transition-colors touch-manipulation`}
      >
        {isListening ? (
          <svg className="w-6 h-6 md:w-8 md:h-8" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a2 2 0 114 0v4a2 2 0 11-4 0V7z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg className="w-6 h-6 md:w-8 md:h-8" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
          </svg>
        )}
      </button>
      
      {isListening && (
        <div className="text-xs md:text-sm text-gray-600 text-center">
          Listening... Tap to stop
        </div>
      )}
      
      {transcript && (
        <div className="w-full max-w-md p-3 bg-gray-100 rounded-lg text-xs md:text-sm leading-relaxed">
          {transcript}
        </div>
      )}
    </div>
  );
};
