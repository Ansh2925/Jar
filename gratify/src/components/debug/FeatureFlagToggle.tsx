'use client';

import React, { useState } from 'react';
import { FEATURE_FLAGS } from '../../config/features';

interface FeatureFlagToggleProps {
  className?: string;
}

const FeatureFlagToggle: React.FC<FeatureFlagToggleProps> = ({ className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!FEATURE_FLAGS.ENABLE_DEBUG_MODE) {
    return null; // Only show in development mode
  }

  return (
    <div className={`fixed bottom-4 left-4 z-50 ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-black text-white px-3 py-2 rounded-lg text-sm font-mono hover:bg-gray-800 transition-colors"
        title="Feature Flags (Dev Only)"
      >
        🎛️ Flags
      </button>
      
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-[250px]">
          <h3 className="font-semibold text-gray-900 mb-3 text-sm">Feature Flags</h3>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">USE_3D_JARS</span>
              <div className={`px-2 py-1 rounded text-xs font-mono ${
                FEATURE_FLAGS.USE_3D_JARS 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-orange-100 text-orange-800'
              }`}>
                {FEATURE_FLAGS.USE_3D_JARS ? 'true' : 'false'}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">ENABLE_DEBUG_MODE</span>
              <div className={`px-2 py-1 rounded text-xs font-mono ${
                FEATURE_FLAGS.ENABLE_DEBUG_MODE 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {FEATURE_FLAGS.ENABLE_DEBUG_MODE ? 'true' : 'false'}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">ENABLE_ANALYTICS</span>
              <div className={`px-2 py-1 rounded text-xs font-mono ${
                FEATURE_FLAGS.ENABLE_ANALYTICS 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {FEATURE_FLAGS.ENABLE_ANALYTICS ? 'true' : 'false'}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">ENABLE_MICRO_ADS</span>
              <div className={`px-2 py-1 rounded text-xs font-mono ${
                FEATURE_FLAGS.ENABLE_MICRO_ADS 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {FEATURE_FLAGS.ENABLE_MICRO_ADS ? 'true' : 'false'}
              </div>
            </div>
          </div>
          
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Current Mode: <strong>{FEATURE_FLAGS.USE_3D_JARS ? '3D (R3F)' : '2D (SVG)'}</strong>
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Edit src/config/features.ts to change flags
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeatureFlagToggle;
