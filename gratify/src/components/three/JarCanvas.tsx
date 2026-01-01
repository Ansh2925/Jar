'use client';

import React, { useRef, useState, useEffect, useCallback, Suspense, forwardRef, useImperativeHandle } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Environment, PerspectiveCamera, Html, useProgress } from '@react-three/drei';
import * as THREE from 'three';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useAccessibility } from '../../hooks/useAccessibility';
import useInertiaDrag from '../../hooks/useInertiaDrag';
import FloatingNotes from './FloatingNotes';
import useAppStore from '../../store/useAppStore';

// Types
interface JarCanvasProps {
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

interface JarCanvasRef {
  setTheme: (themeId: string) => void;
  setFillLevel: (level: number) => void;
  announceStatus: (message: string) => void;
}

// Simple GLB loader that falls back gracefully
const GLBModel: React.FC<{ theme: string; onLoad: (gltf: any) => void; onError: () => void }> = ({ theme, onLoad, onError }) => {
  const gltfPath = `/glb/${theme}.glb`;
  
  let gltf = null;
  let loadError = false;
  
  try {
    gltf = useGLTF(gltfPath);
  } catch (error) {
    console.error('GLB loading error:', error);
    loadError = true;
  }
  
  useEffect(() => {
    if (loadError) {
      onError();
    } else if (gltf && gltf.scene) {
      onLoad(gltf);
    } else {
      // GLB exists but has no scene
      console.warn(`GLB model loaded but has no scene for theme '${theme}'`);
      onError();
    }
  }, [gltf, loadError, theme, onLoad, onError]);
  
  return null;
};

// Error boundary wrapper for GLB loading
class GLBErrorBoundary extends React.Component<
  { children: React.ReactNode; onError: () => void; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('GLB Error Boundary caught an error:', error, errorInfo);
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}
const ROTATION_PERIOD = 12; // seconds for full rotation
const FLOAT_AMPLITUDE = 12; // pixels
const FLOAT_PERIOD = 6; // seconds

// Loading Component
const LoadingFallback: React.FC = () => {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-2 text-gray-600">
        <div className="w-12 h-16 border-2 border-gray-300 rounded-lg animate-pulse bg-gray-100"></div>
        <div className="text-sm">Loading... {Math.round(progress)}%</div>
      </div>
    </Html>
  );
};

// Lights and Environment component
const LightsAndEnv: React.FC = () => {
  return (
    <>
      {/* Environment with HDR or fallback */}
      <Suspense fallback={null}>
        <Environment 
          files="/env/env_small.hdr"
          background={false}
          // Fallback to preset if HDR not available
          preset="sunset"
        />
      </Suspense>
      
      {/* Key lighting for the jar */}
      <ambientLight intensity={0.4} />
      
      {/* Main directional light */}
      <directionalLight
        position={[5, 10, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0001}
      />
      
      {/* Fill light */}
      <pointLight position={[-3, 2, 3]} intensity={0.6} color={0xffffff} />
      
      {/* Rim light */}
      <pointLight position={[0, -1, -5]} intensity={0.4} color={0x87ceeb} />
    </>
  );
};

// Jar Model component
interface JarModelProps {
  theme: string;
  autoRotate: boolean;
  reducedMotion: boolean;
  fillLevel: number;
}

const JarModel: React.FC<JarModelProps> = ({ 
  theme, 
  autoRotate, 
  reducedMotion, 
  fillLevel 
}) => {
  const jarGroupRef = useRef<THREE.Group>(null);
  const [baseY, setBaseY] = useState(0);
  const [useProceduralJar, setUseProceduralJar] = useState(true); // Default to procedural
  const [gltfModel, setGltfModel] = useState<any>(null);

  // Use the inertia drag hook
  const { ref: rotationRef, onPointerDown, onPointerMove, onPointerUp } = useInertiaDrag();

  // Handle GLB loading
  const handleGLBLoad = useCallback((gltf: any) => {
    console.log(`✅ GLB model loaded successfully for theme '${theme}'`);
    console.log('📦 GLB scene:', gltf.scene);
    console.log('🔗 GLB nodes:', Object.keys(gltf.nodes || {}));
    console.log('🎨 GLB materials:', Object.keys(gltf.materials || {}));
    
    setGltfModel(gltf);
    setUseProceduralJar(false);
  }, [theme]);
  
  const handleGLBError = useCallback(() => {
    console.warn(`⚠️ GLB model not available for theme '${theme}', using procedural fallback`);
    setGltfModel(null);
    setUseProceduralJar(true);
  }, [theme]);

  // Create materials with exact specifications
  const glassMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      transmission: 1,
      thickness: 0.6,
      roughness: 0.06,
      metalness: 0,
      ior: 1.45,
      clearcoat: 0.15,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.2,
      reflectivity: 0.9,
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
    });
  }, []);

  // Backup material for problematic cases
  const backupMaterial = React.useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      roughness: 0.1,
      metalness: 0,
    });
  }, []);

  // Inner glow material for fill level
  const glowMaterial = React.useMemo(() => {
    return new THREE.MeshLambertMaterial({
      emissive: new THREE.Color(0xfff2e6),
      emissiveIntensity: 0.2 + fillLevel * 0.8,
      transparent: true,
      opacity: 0.4,
    });
  }, [fillLevel]);

  // Apply materials and setup to loaded GLB model
  useEffect(() => {
    if (gltfModel?.scene && !useProceduralJar) {
      const scene = gltfModel.scene;
      
      console.log('🔍 Analyzing GLB model structure...');
      console.log('📦 Scene children:', scene.children.length);
      
      // Get bounding box and adjust scale
      const bbox = new THREE.Box3().setFromObject(scene);
      const size = bbox.getSize(new THREE.Vector3());
      const maxSize = Math.max(size.x, size.y, size.z);
      
      console.log('📏 Model size:', { x: size.x, y: size.y, z: size.z, max: maxSize });
      
      // Scale if needed
      if (maxSize > 5) {
        const scale = 3 / maxSize;
        scene.scale.set(scale, scale, scale);
        console.log(`📐 Scaled model by ${scale}`);
      } else if (maxSize < 0.5) {
        const scale = 2 / maxSize;
        scene.scale.set(scale, scale, scale);
        console.log(`📐 Upscaled model by ${scale}`);
      }
      
      // Center the model
      const center = bbox.getCenter(new THREE.Vector3());
      scene.position.copy(center.multiplyScalar(-1));
      console.log('🎯 Centered model at:', scene.position);
      
      // Apply materials to all meshes
      let meshCount = 0;
      let appliedCount = 0;
      
      scene.traverse((child: any) => {
        if (child instanceof THREE.Mesh) {
          meshCount++;
          const meshName = child.name || `Mesh_${meshCount}`;
          console.log(`🔧 Processing mesh: ${meshName}`);
          console.log('  - Geometry:', child.geometry?.type, 'vertices:', child.geometry?.attributes?.position?.count || 0);
          console.log('  - Current material:', child.material?.type || 'none');
          
          if (child.geometry && child.geometry.attributes.position) {
            try {
              // Clone material to avoid conflicts
              const newMaterial = glassMaterial.clone();
              child.material = newMaterial;
              child.castShadow = true;
              child.receiveShadow = true;
              appliedCount++;
              console.log(`  ✅ Applied glass material to: ${meshName}`);
            } catch (error) {
              console.warn(`  ❌ Failed to apply material to ${meshName}:`, error);
              // Fallback to basic material
              child.material = backupMaterial.clone();
            }
          } else {
            console.warn(`  ⚠️ Mesh ${meshName} has invalid geometry, skipping`);
          }
        }
      });
      
      console.log(`✅ GLB processing complete: ${appliedCount}/${meshCount} meshes updated`);
    }
  }, [gltfModel?.scene, gltfModel?.nodes, gltfModel?.materials, glassMaterial, backupMaterial, useProceduralJar]);

  // Animation loop
  useFrame((state) => {
    if (!jarGroupRef.current) return;

    const jarGroup = jarGroupRef.current;
    const time = state.clock.elapsedTime;

    // Auto-rotation (12s period)
    if (autoRotate && !reducedMotion) {
      const rotationSpeed = (Math.PI * 2) / (ROTATION_PERIOD * 60); // 60fps assumption
      jarGroup.rotation.y += rotationSpeed;
    }

    // Apply manual rotation from drag hook
    jarGroup.rotation.y = rotationRef.current;

    // Floating animation (6s period, 12px amplitude)
    if (!reducedMotion) {
      const floatOffset = Math.sin(time * (2 * Math.PI / FLOAT_PERIOD)) * (FLOAT_AMPLITUDE / 200);
      jarGroup.position.y = baseY + floatOffset;
    }
  });

  // Set initial position
  useEffect(() => {
    if (jarGroupRef.current) {
      setBaseY(jarGroupRef.current.position.y);
    }
  }, []);

  // Fallback procedural jar if GLB fails to load
  const ProceduralJar: React.FC = () => (
    <group>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 1.0, 2.0, 32]} />
        <primitive object={glassMaterial} />
      </mesh>
      {/* Lid */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.85, 0.1, 32]} />
        <primitive object={glassMaterial} />
      </mesh>
      {/* Knob */}
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <primitive object={glassMaterial} />
      </mesh>
    </group>
  );

  // Create safe event handlers that work with both React and Three.js events
  const handlePointerDown = useCallback((event: any) => {
    try {
      onPointerDown(event);
    } catch (error) {
      console.warn('PointerDown error:', error);
    }
  }, [onPointerDown]);
  
  const handlePointerMove = useCallback((event: any) => {
    try {
      onPointerMove(event);
    } catch (error) {
      console.warn('PointerMove error:', error);
    }
  }, [onPointerMove]);
  
  const handlePointerUp = useCallback((event: any) => {
    try {
      onPointerUp(event);
    } catch (error) {
      console.warn('PointerUp error:', error);
    }
  }, [onPointerUp]);

  return (
    <group 
      ref={jarGroupRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* GLB Model with Error Boundary */}
      <GLBErrorBoundary 
        onError={handleGLBError}
        fallback={null}
      >
        <GLBModel 
          theme={theme}
          onLoad={handleGLBLoad}
          onError={handleGLBError}
        />
      </GLBErrorBoundary>
      
      {/* GLB Model or Procedural Fallback */}
      {gltfModel?.scene && !useProceduralJar ? (
        <>
          <primitive 
            object={gltfModel.scene}
            scale={[1, 1, 1]}
            position={[0, 0, 0]}
          />
          {/* Debug helper to confirm GLB is loaded */}
          {process.env.NODE_ENV === 'development' && (
            <mesh position={[0, 3, 0]}>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshBasicMaterial color="green" />
            </mesh>
          )}
        </>
      ) : (
        <>
          <ProceduralJar />
          {/* Debug helper to confirm fallback is used */}
          {process.env.NODE_ENV === 'development' && (
            <mesh position={[0, 3, 0]}>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshBasicMaterial color="red" />
            </mesh>
          )}
        </>
      )}
      
      {/* Inner glow for fill level visualization */}
      <mesh position={[0, -0.3, 0]} scale={[0.8, fillLevel, 0.8]}>
        <cylinderGeometry args={[0.7, 0.8, 1.0, 16]} />
        <primitive object={glowMaterial} />
      </mesh>
    </group>
  );
};

// Main component with forwardRef for imperative methods
const JarCanvas = forwardRef<JarCanvasRef, JarCanvasProps>(
  ({ 
    theme = 'jar_theme_01', 
    autoRotate = true, 
    reducedMotion, 
    ariaLabel, 
    ariaDescribedBy, 
    className = "",
    style = {},
    enableInteraction = true,
    showDebugInfo = false,
    fallbackContent
  }, ref) => {
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = reducedMotion ?? prefersReducedMotion;
    
    // Initialize accessibility features
    useAccessibility();
    
    // Get accessibility settings from store
    const settings = useAppStore((state) => state.settings);
    const notes = useAppStore((state) => state.notes);
    
    const [currentTheme, setCurrentTheme] = useState(theme);
    const [fillLevel, setFillLevel] = useState(0.4);
    const [rotationEnabled, setRotationEnabled] = useState(autoRotate);
    const [statusMessage, setStatusMessage] = useState('');

    // Generate dynamic description
    const notesCount = notes.length;
    const dynamicDescription = `3D jar containing ${notesCount} ${notesCount === 1 ? 'note' : 'notes'}. Use mouse or touch to rotate and explore the jar. Current theme: ${currentTheme}.`;

    // Screen reader announcements
    const announceStatus = useCallback((message: string) => {
      setStatusMessage(message);
      // Clear after 5 seconds
      setTimeout(() => setStatusMessage(''), 5000);
    }, []);

    // Expose imperative methods
    useImperativeHandle(ref, () => ({
      setTheme: (themeId: string) => {
        setCurrentTheme(themeId);
        announceStatus(`Theme changed to ${themeId}`);
      },
      setFillLevel: (level: number) => {
        const newLevel = Math.max(0, Math.min(1, level));
        setFillLevel(newLevel);
        announceStatus(`Jar fill level changed to ${Math.round(newLevel * 100)}%`);
      },
      announceStatus
    }));

    // Performance settings
    const dpr = typeof window !== 'undefined' 
      ? [1, Math.min(window.devicePixelRatio, 2)] 
      : [1, 2];

    return (
      <div 
        className={`w-full h-full relative ${className}`}
        style={style}
        role="region"
        aria-label={ariaLabel || "Interactive 3D Gratitude Jar"}
        aria-describedby="jar-description jar-status"
      >
        {/* Skip link for keyboard users */}
        <a 
          href="#main-content" 
          className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-black focus:text-white focus:px-4 focus:py-2 focus:rounded"
        >
          Skip to main content
        </a>
        
        {/* Screen reader description */}
        <div 
          id="jar-description" 
          className="sr-only"
          aria-live="polite"
        >
          {dynamicDescription}
          {settings.reducedMotion && " Animations are disabled based on your preferences."}
        </div>
        
        {/* Live status announcements */}
        <div 
          id="jar-status" 
          className="sr-only"
          aria-live="assertive"
          aria-atomic="true"
        >
          {statusMessage}
        </div>

        <Canvas
          dpr={dpr as [number, number]}
          shadows
          gl={{
            preserveDrawingBuffer: false,
            powerPreference: 'high-performance',
            antialias: true,
          }}
          camera={{ 
            position: [0, 2, 5], 
            fov: 45,
            near: 0.1,
            far: 1000
          }}
          aria-label="Interactive 3D jar visualization"
          tabIndex={0}
          role="application"
          className={`focus:outline-none ${settings.focusIndicators ? 'focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50' : ''}`}
          onKeyDown={(e) => {
            // Keyboard controls for accessibility
            switch (e.code) {
              case 'ArrowLeft':
                e.preventDefault();
                announceStatus('Rotating jar left');
                break;
              case 'ArrowRight':
                e.preventDefault();
                announceStatus('Rotating jar right');
                break;
              case 'Space':
                e.preventDefault();
                setRotationEnabled(!rotationEnabled);
                announceStatus(rotationEnabled ? 'Auto-rotation disabled' : 'Auto-rotation enabled');
                break;
              case 'Enter':
                e.preventDefault();
                announceStatus(`Jar has ${notesCount} notes. Current theme: ${currentTheme}`);
                break;
              case 'KeyR':
                if (e.ctrlKey || e.metaKey) {
                  e.preventDefault();
                  announceStatus('Jar view reset');
                }
                break;
            }
          }}
        >
          {/* Lights and Environment */}
          <LightsAndEnv />

          {/* Jar Model */}
          <Suspense fallback={<LoadingFallback />}>
            <JarModel
              theme={currentTheme}
              autoRotate={rotationEnabled && !shouldReduceMotion}
              reducedMotion={shouldReduceMotion}
              fillLevel={fillLevel}
            />
          </Suspense>

          {/* Floating Notes */}
          <Suspense fallback={null}>
            <FloatingNotes
              reducedMotion={shouldReduceMotion}
            />
          </Suspense>
        </Canvas>

        {/* Accessibility controls */}
        <div className="absolute top-4 right-4 flex gap-2" role="toolbar" aria-label="Jar controls">
          <button
            onClick={() => {
              setRotationEnabled(!rotationEnabled);
              announceStatus(rotationEnabled ? 'Auto-rotation disabled' : 'Auto-rotation enabled');
            }}
            className={`
              bg-white/90 hover:bg-white text-gray-700 px-3 py-1 rounded-lg text-sm font-medium 
              shadow-lg border border-white/30 transition-all min-h-[44px] min-w-[44px]
              ${settings.focusIndicators ? 'focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50' : 'focus:outline-none focus:ring-2 focus:ring-blue-500'}
            `}
            aria-label={`${rotationEnabled ? 'Disable' : 'Enable'} jar auto-rotation`}
            aria-pressed={rotationEnabled}
            type="button"
          >
            <span aria-hidden="true">{rotationEnabled ? '⏸️' : '▶️'}</span>
            <span className="sr-only">{rotationEnabled ? 'Pause' : 'Play'}</span> Rotation
          </button>
          
          {/* Theme selector for accessibility */}
          <select
            value={currentTheme}
            onChange={(e) => {
              setCurrentTheme(e.target.value);
              announceStatus(`Theme changed to ${e.target.value}`);
            }}
            className={`
              bg-white/90 hover:bg-white text-gray-700 px-3 py-1 rounded-lg text-sm font-medium 
              shadow-lg border border-white/30 transition-all min-h-[44px]
              ${settings.focusIndicators ? 'focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50' : 'focus:outline-none focus:ring-2 focus:ring-blue-500'}
            `}
            aria-label="Select jar theme"
          >
            <option value="jar_theme_01">Theme 1</option>
            <option value="jar_theme_02">Theme 2</option>
          </select>
        </div>

        {/* Keyboard shortcuts help */}
        <div className="absolute bottom-4 left-4 opacity-75">
          <details className="bg-white/90 rounded-lg p-2 text-xs text-gray-600">
            <summary className="cursor-pointer font-medium hover:text-gray-800">
              Keyboard shortcuts
            </summary>
            <div className="mt-2 space-y-1">
              <div><kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">←→</kbd> Rotate jar</div>
              <div><kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Space</kbd> Toggle auto-rotation</div>
              <div><kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Enter</kbd> Get jar info</div>
              <div><kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Ctrl+R</kbd> Reset view</div>
            </div>
          </details>
        </div>

        {/* Alternative content for no-JS users */}
        <noscript>
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            {fallbackContent || (
              <div className="text-center p-8 max-w-md">
                <div className="text-6xl mb-4">🫙</div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Gratitude Jar</h3>
                <p className="text-gray-600 mb-4">
                  Your digital gratitude jar contains {notesCount} {notesCount === 1 ? 'note' : 'notes'}.
                  Enable JavaScript to view the interactive 3D visualization.
                </p>
                <div className="text-left">
                  <h4 className="font-medium text-gray-700 mb-2">Recent notes:</h4>
                  <ul className="space-y-1 text-sm text-gray-600">
                    {notes.slice(0, 3).map((note, index) => (
                      <li key={index} className="truncate">• {note.content}</li>
                    ))}
                    {notes.length > 3 && (
                      <li className="text-gray-500">... and {notes.length - 3} more</li>
                    )}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </noscript>
      </div>
    );
  }
);

JarCanvas.displayName = 'JarCanvas';

// Preload the GLB model for better performance
useGLTF.preload('/glb/jar_theme_01.glb');

export default JarCanvas;
export type { JarCanvasRef };