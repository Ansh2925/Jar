'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { FEATURE_FLAGS } from '../../config/features';

// Import both implementations for comparison
const Jar2D = dynamic(() => import('../../components/two-d/Jar2D'), {
  ssr: false,
  loading: () => <div className="w-full h-64 bg-gray-100 animate-pulse rounded-lg flex items-center justify-center">Loading 2D...</div>
});

const JarCanvas3D = dynamic(() => import('../../components/three/JarCanvas'), {
  ssr: false,
  loading: () => <div className="w-full h-64 bg-gray-100 animate-pulse rounded-lg flex items-center justify-center">Loading 3D...</div>
});

// This page is only available in development
const ComparisonPage: React.FC = () => {
  const [theme, setTheme] = useState('jar_theme_01');
  const [enableInteractions, setEnableInteractions] = useState(true);
  const [showDebugInfo, setShowDebugInfo] = useState(true);
  
  // Sample notes for testing
  const sampleNotes = [
    { id: '1', text: 'Grateful for sunshine', color: '#fbbf24', angleDeg: 0, radiusPct: 120, speed: 0.8 },
    { id: '2', text: 'Family dinner tonight', color: '#f59e0b', angleDeg: 60, radiusPct: 140, speed: 1.2 },
    { id: '3', text: 'Morning coffee', color: '#d97706', angleDeg: 120, radiusPct: 130, speed: 1.0 },
    { id: '4', text: 'Friend called', color: '#92400e', angleDeg: 180, radiusPct: 125, speed: 0.9 },
    { id: '5', text: 'Good health', color: '#fbbf24', angleDeg: 240, radiusPct: 135, speed: 1.1 },
    { id: '6', text: 'Beautiful music', color: '#f59e0b', angleDeg: 300, radiusPct: 145, speed: 0.7 }
  ];

  // Only show in development
  if (!FEATURE_FLAGS.ENABLE_DEBUG_MODE) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Comparison Page</h1>
          <p className="text-gray-600">This page is only available in development mode.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            3D vs 2D Jar Implementation Comparison
          </h1>
          <p className="text-gray-600">
            Side-by-side comparison of both implementations for testing and evaluation
          </p>
        </div>

        {/* Controls */}
        <div className="mb-6 flex flex-wrap gap-4 justify-center items-center bg-white p-4 rounded-lg shadow">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Theme:</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm"
            >
              <option value="jar_theme_01">Theme 1</option>
              <option value="jar_theme_02">Theme 2</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={enableInteractions}
                onChange={(e) => setEnableInteractions(e.target.checked)}
                className="mr-1"
              />
              Enable Interactions
            </label>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={showDebugInfo}
                onChange={(e) => setShowDebugInfo(e.target.checked)}
                className="mr-1"
              />
              Show Debug Info
            </label>
          </div>
        </div>

        {/* Side by Side Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 2D Implementation */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-orange-500 text-white p-3">
              <h2 className="text-lg font-semibold">2D SVG Implementation</h2>
              <p className="text-sm opacity-90">Lightweight, universal browser support</p>
            </div>
            
            <div className="h-96 p-4 relative">
              <Jar2D
                fillLevel={0.6}
                notes={sampleNotes}
                onNoteClick={(note) => console.log('2D Note clicked:', note)}
                interactive={enableInteractions}
                showRotationButton={false}
                ariaLabel="2D SVG jar for comparison testing"
              />
              
              {/* Debug Info for 2D */}
              {showDebugInfo && (
                <div className="absolute top-2 left-2 bg-black/80 text-white text-xs p-2 rounded font-mono z-10">
                  <div>Mode: 2D SVG</div>
                  <div>Theme: {theme}</div>
                  <div>Notes: {sampleNotes.length}</div>
                  <div>Fill: 60%</div>
                  <div>Interactive: {enableInteractions ? 'ON' : 'OFF'}</div>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-gray-50 border-t">
              <h3 className="font-medium text-gray-800 mb-2">Pros:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>✅ Lightweight bundle size</li>
                <li>✅ Works on all devices</li>
                <li>✅ Fast loading</li>
                <li>✅ No WebGL dependency</li>
                <li>✅ Easy to customize</li>
              </ul>
              
              <h3 className="font-medium text-gray-800 mb-2 mt-4">Cons:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>❌ Less visual impact</li>
                <li>❌ Limited 3D effects</li>
                <li>❌ Simpler interactions</li>
              </ul>
            </div>
          </div>

          {/* 3D Implementation */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-blue-500 text-white p-3">
              <h2 className="text-lg font-semibold">3D React Three Fiber Implementation</h2>
              <p className="text-sm opacity-90">Rich graphics, immersive experience</p>
            </div>
            
            <div className="h-96 p-4">
              <JarCanvas3D
                theme={theme}
                enableInteraction={enableInteractions}
                showDebugInfo={showDebugInfo}
                className="w-full h-full"
                ariaLabel="3D React Three Fiber jar for comparison testing"
              />
            </div>
            
            <div className="p-4 bg-gray-50 border-t">
              <h3 className="font-medium text-gray-800 mb-2">Pros:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>✅ Stunning visual effects</li>
                <li>✅ Real 3D interactions</li>
                <li>✅ Advanced materials</li>
                <li>✅ Immersive experience</li>
                <li>✅ GLB model support</li>
              </ul>
              
              <h3 className="font-medium text-gray-800 mb-2 mt-4">Cons:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>❌ Larger bundle size</li>
                <li>❌ Requires WebGL</li>
                <li>❌ Complex error handling</li>
                <li>❌ Performance overhead</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Performance Comparison</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <h3 className="font-medium text-gray-800 mb-2">Bundle Size</h3>
              <div className="text-2xl font-bold text-orange-500">~50KB</div>
              <div className="text-sm text-gray-600">2D Implementation</div>
              <div className="text-2xl font-bold text-blue-500 mt-2">~2MB</div>
              <div className="text-sm text-gray-600">3D Implementation</div>
            </div>
            
            <div className="text-center">
              <h3 className="font-medium text-gray-800 mb-2">Browser Support</h3>
              <div className="text-2xl font-bold text-green-500">100%</div>
              <div className="text-sm text-gray-600">2D (Universal)</div>
              <div className="text-2xl font-bold text-yellow-500 mt-2">~95%</div>
              <div className="text-sm text-gray-600">3D (WebGL Required)</div>
            </div>
            
            <div className="text-center">
              <h3 className="font-medium text-gray-800 mb-2">Loading Time</h3>
              <div className="text-2xl font-bold text-green-500">Fast</div>
              <div className="text-sm text-gray-600">2D Implementation</div>
              <div className="text-2xl font-bold text-yellow-500 mt-2">Moderate</div>
              <div className="text-sm text-gray-600">3D Implementation</div>
            </div>
          </div>
        </div>

        {/* Feature Flag Status */}
        <div className="mt-8 bg-gray-800 text-white rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Current Configuration</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-gray-300">USE_3D_JARS:</span>
              <span className={`ml-2 px-2 py-1 rounded text-sm font-mono ${
                FEATURE_FLAGS.USE_3D_JARS 
                  ? 'bg-green-600 text-white' 
                  : 'bg-orange-600 text-white'
              }`}>
                {FEATURE_FLAGS.USE_3D_JARS ? 'true (3D Active)' : 'false (2D Active)'}
              </span>
            </div>
            <div>
              <span className="text-gray-300">Production Mode:</span>
              <span className="ml-2 px-2 py-1 rounded text-sm font-mono bg-blue-600 text-white">
                {FEATURE_FLAGS.USE_3D_JARS ? '3D React Three Fiber' : '2D SVG'}
              </span>
            </div>
          </div>
          
          <div className="mt-4 text-sm text-gray-300">
            To change the production implementation, edit <code>src/config/features.ts</code>
          </div>
        </div>

        {/* Testing Checklist */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Testing Checklist</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-800 mb-3">Functionality Tests</h3>
              <div className="space-y-2 text-sm">
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Jar renders correctly
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Theme switching works
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Interactions respond properly
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Notes display correctly
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Mobile responsive
                </label>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-800 mb-3">Accessibility Tests</h3>
              <div className="space-y-2 text-sm">
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Keyboard navigation works
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Screen reader compatible
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Reduced motion respected
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Focus indicators visible
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  ARIA labels present
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonPage;
