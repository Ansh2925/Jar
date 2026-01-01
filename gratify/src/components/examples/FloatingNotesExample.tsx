'use client';

import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import FloatingNotes from '../three/FloatingNotes';

const FloatingNotesExample: React.FC = () => {
  const [reducedMotion, setReducedMotion] = useState(false);

  return (
    <div className="w-full h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm p-4 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-2">FloatingNotes Demo</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="reduced-motion"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
            />
            <label htmlFor="reduced-motion">Reduced Motion</label>
          </div>
        </div>
        
        <div className="mt-4 space-y-1 text-xs text-gray-600">
          <p>• Simple floating notes revolving around jar</p>
          <p>• Notes display actual gratitude content</p>
          <p>• Smooth circular orbital motion</p>
          <p>• Billboard effect faces camera</p>
          <p>• Respects reduced motion preferences</p>
        </div>
      </div>

      <Canvas
        camera={{ position: [0, 0, 100], fov: 60 }}
        gl={{ antialias: true }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={0.8} />
        
        <FloatingNotes
          reducedMotion={reducedMotion}
        />
      </Canvas>
      
      <div className="absolute bottom-4 left-4 z-10 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg text-xs text-gray-700">
        <p className="font-medium">Features Demonstrated:</p>
        <ul className="mt-1 space-y-1">
          <li>✓ Simple revolving motion around jar center</li>
          <li>✓ Billboard effect (notes always face camera)</li>
          <li>✓ Real gratitude note content display</li>
          <li>✓ Smooth circular orbital animations</li>
          <li>✓ Performance-optimized rendering</li>
          <li>✓ Reduced motion accessibility support</li>
        </ul>
      </div>
    </div>
  );
};

export default FloatingNotesExample;
