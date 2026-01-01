import React, { useRef, useState } from 'react';
import JarHeroScene, { type JarHeroSceneRef } from '../three/JarHeroScene';

/**
 * Example usage component showing how to integrate JarHeroScene
 * This demonstrates the theme switching and fill level controls
 */
const JarHeroExample: React.FC = () => {
  const jarRef = useRef<JarHeroSceneRef>(null);
  const [currentTheme, setCurrentTheme] = useState('jar_theme_01');
  const [fillLevel, setFillLevel] = useState(0.4);
  const [autoRotate, setAutoRotate] = useState(true);

  const themes = [
    'jar_theme_01',
    'jar_theme_02', 
    'jar_theme_03',
    'jar_theme_04'
  ];

  const handleThemeChange = (theme: string) => {
    setCurrentTheme(theme);
    jarRef.current?.setTheme(theme);
  };

  const handleFillLevelChange = (level: number) => {
    setFillLevel(level);
    jarRef.current?.setFillLevel(level);
  };

  return (
    <div className="w-full h-screen relative bg-gradient-to-br from-blue-50 to-cyan-50">
      {/* Jar Scene */}
      <JarHeroScene
        ref={jarRef}
        theme={currentTheme}
        autoRotate={autoRotate}
      />

      {/* Controls Panel */}
      <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg max-w-xs">
        <h3 className="font-semibold text-gray-800 mb-3">Jar Controls</h3>
        
        {/* Theme Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Theme
          </label>
          <select
            value={currentTheme}
            onChange={(e) => handleThemeChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {themes.map(theme => (
              <option key={theme} value={theme}>
                {theme.replace('jar_theme_', 'Theme ').replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        {/* Fill Level */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fill Level ({Math.round(fillLevel * 100)}%)
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={fillLevel}
            onChange={(e) => handleFillLevelChange(parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Auto Rotate Toggle */}
        <div className="mb-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={autoRotate}
              onChange={(e) => setAutoRotate(e.target.checked)}
              className="rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Auto Rotate</span>
          </label>
        </div>

        {/* Instructions */}
        <div className="text-xs text-gray-600 mt-4 p-3 bg-blue-50 rounded-md">
          <p className="font-medium mb-1">Controls:</p>
          <ul className="space-y-1">
            <li>• Click and drag to rotate</li>
            <li>• Arrow keys for precise rotation</li>
            <li>• Spacebar to toggle auto-rotation</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default JarHeroExample;
