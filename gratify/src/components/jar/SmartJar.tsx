'use client';

import React, { Suspense, forwardRef } from 'react';
import dynamic from 'next/dynamic';
import { FEATURE_FLAGS } from '../../config/features';
import JarCanvasSkeleton from '../ui/JarCanvasSkeleton';

// Types for the unified jar interface
interface UnifiedJarProps {
  theme?: string;
  autoRotate?: boolean;
  reducedMotion?: boolean;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  className?: string;
  style?: React.CSSProperties;
  enableInteraction?: boolean;
  showDebugInfo?: boolean;
  fallbackContent?: React.ReactNode;
}

interface UnifiedJarRef {
  setTheme: (themeId: string) => void;
  setFillLevel: (level: number) => void;
  announceStatus: (message: string) => void;
}

// Lazy load components based on feature flag
const JarCanvas3D = dynamic(() => import('../three/JarCanvas'), {
  ssr: false,
  loading: () => <JarCanvasSkeleton />
});

const Jar2D = dynamic(() => import('../two-d/Jar2D'), {
  ssr: false,
  loading: () => <JarCanvasSkeleton />
});

// Smart component that chooses implementation based on feature flag
const SmartJar = forwardRef<UnifiedJarRef, UnifiedJarProps>((props, ref) => {
  // Debug: Log which implementation is being used
  if (FEATURE_FLAGS.ENABLE_DEBUG_MODE) {
    console.log(`🫙 Using ${FEATURE_FLAGS.USE_3D_JARS ? '3D' : '2D'} Jar implementation`);
  }

  if (FEATURE_FLAGS.USE_3D_JARS) {
    return (
      <Suspense fallback={<JarCanvasSkeleton />}>
        <JarCanvas3D ref={ref} {...props} />
      </Suspense>
    );
  } else {
    // For 2D implementation, we need to adapt the props
    const {
      theme,
      autoRotate,
      reducedMotion,
      className,
      style,
      enableInteraction = true,
      showDebugInfo = false,
      fallbackContent,
      ...otherProps
    } = props;

    // Create sample notes if none provided
    const sampleNotes = [
      { id: '1', text: 'Gratitude', color: '#fbbf24', angleDeg: 0, radiusPct: 120, speed: 0.8 },
      { id: '2', text: 'Joy', color: '#f59e0b', angleDeg: 120, radiusPct: 140, speed: 1.0 },
      { id: '3', text: 'Peace', color: '#d97706', angleDeg: 240, radiusPct: 130, speed: 0.9 }
    ];

    return (
      <Suspense fallback={<JarCanvasSkeleton />}>
        <div className={className} style={style}>
          <Jar2D
            fillLevel={0.6}
            notes={sampleNotes}
            interactive={enableInteraction}
            showRotationButton={false}
            {...otherProps}
          />
          
          {/* Debug Info */}
          {showDebugInfo && (
            <div className="absolute top-2 left-2 bg-black/80 text-white text-xs p-2 rounded font-mono z-10">
              <div>Mode: 2D SVG (SmartJar)</div>
              <div>Theme: {theme || 'default'}</div>
              <div>Interactive: {enableInteraction ? 'ON' : 'OFF'}</div>
            </div>
          )}
        </div>
      </Suspense>
    );
  }
});

SmartJar.displayName = 'SmartJar';

export default SmartJar;
export type { UnifiedJarProps, UnifiedJarRef };
