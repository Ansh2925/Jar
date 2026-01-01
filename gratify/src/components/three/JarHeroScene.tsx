'use client';

import React, { useRef, useState, useEffect, useCallback, Suspense, forwardRef, useImperativeHandle } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Environment, Html } from '@react-three/drei';
import * as THREE from 'three';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import FloatingNotes from './FloatingNotes';

// Types
interface JarHeroSceneProps {
  theme?: string;
  autoRotate?: boolean;
  reducedMotion?: boolean;
}

interface JarHeroSceneRef {
  setTheme: (themeId: string) => void;
  setFillLevel: (level: number) => void;
}

// Constants
const ROTATION_PERIOD = 12; // seconds for full rotation
const FLOAT_AMPLITUDE = 12; // pixels
const FLOAT_PERIOD = 6; // seconds
const DRAG_SENSITIVITY = 0.008;
const INERTIA_DAMPING = 0.95;
const KEYBOARD_ROTATION_DEGREES = 15;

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
      
      {/* Additional lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={0.8}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
    </>
  );
};

// Jar Model component
interface JarModelProps {
  theme: string;
  autoRotate: boolean;
  reducedMotion: boolean;
  fillLevel: number;
  onThemeChange?: (theme: string) => void;
}

const JarModel: React.FC<JarModelProps> = ({ 
  theme, 
  autoRotate, 
  reducedMotion, 
  fillLevel 
}) => {
  const jarGroupRef = useRef<THREE.Group>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [velocity, setVelocity] = useState(0);
  const [targetRotation, setTargetRotation] = useState(0);
  const [baseY, setBaseY] = useState(0);

  // Load GLB with proper error handling
  const gltfPath = `/glb/${theme}.glb`;
  const gltf = useGLTF(gltfPath);
  const scene = gltf?.scene || null;
  
  // Track loading state
  useEffect(() => {
    if (gltf && gltf.scene) {
      console.log(`GLB model loaded successfully for theme '${theme}'`);
      console.log('Available nodes:', Object.keys(gltf.nodes || {}));
      console.log('Available materials:', Object.keys(gltf.materials || {}));
    } else {
      console.warn(`GLB model failed to load for theme '${theme}', using procedural fallback`);
    }
  }, [gltf, theme]);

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
    if (scene) {
      // Log available nodes and materials for debugging
      console.log('Available nodes:', Object.keys(gltf?.nodes || {}));
      console.log('Available materials:', Object.keys(gltf?.materials || {}));
      
      // Traverse and apply materials
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          console.log(`Found mesh: ${child.name || 'unnamed'}, material:`, child.material);
          
          // Apply glass material to main jar parts
          if (child.name?.toLowerCase().includes('jar') || 
              child.name?.toLowerCase().includes('body') || 
              child.name?.toLowerCase().includes('glass') ||
              !child.name || // Apply to unnamed meshes too
              child.material) {
            
            // Clone the glass material for this mesh to avoid conflicts
            const materialClone = glassMaterial.clone();
            child.material = materialClone;
            child.castShadow = true;
            child.receiveShadow = true;
            console.log(`Applied glass material to: ${child.name || 'unnamed mesh'}`);
          }
        }
      });
      
      console.log(`GLB model setup complete for theme '${theme}'`);
    }
  }, [scene, gltf?.nodes, gltf?.materials, glassMaterial, theme]);

  // Listen for keyboard rotation events
  useEffect(() => {
    const handleKeyboardRotate = (event: CustomEvent) => {
      const { delta } = event.detail;
      setTargetRotation(prev => prev + delta);
    };

    window.addEventListener('jarKeyboardRotate', handleKeyboardRotate as EventListener);
    return () => window.removeEventListener('jarKeyboardRotate', handleKeyboardRotate as EventListener);
  }, []);

  // Animation loop
  useFrame((state) => {
    if (!jarGroupRef.current) return;

    const jarGroup = jarGroupRef.current;
    const time = state.clock.elapsedTime;

    // Auto-rotation (12s period)
    if (autoRotate && !reducedMotion && !isDragging) {
      const rotationSpeed = (Math.PI * 2) / (ROTATION_PERIOD * 60); // 60fps assumption
      setTargetRotation(prev => prev + rotationSpeed);
    }

    // Apply rotation with smooth interpolation and inertia
    if (!isDragging) {
      jarGroup.rotation.y += velocity;
      setVelocity(prev => prev * INERTIA_DAMPING);
      // Stop tiny movements
      if (Math.abs(velocity) < 0.0001) setVelocity(0);
    }
    
    // Smooth rotation towards target
    const rotDiff = targetRotation - jarGroup.rotation.y;
    jarGroup.rotation.y += rotDiff * 0.08;

    // Floating animation (6s period, 12px amplitude)
    if (!reducedMotion) {
      const floatOffset = Math.sin(time * (2 * Math.PI / FLOAT_PERIOD)) * (FLOAT_AMPLITUDE / 200);
      jarGroup.position.y = baseY + floatOffset;
    }
  });

  // Drag handlers
  const handlePointerDown = useCallback((event: any) => {
    setIsDragging(true);
    event.stopPropagation();
  }, []);

  const handlePointerMove = useCallback((event: any) => {
    if (!isDragging) return;
    
    const deltaX = event.movementX || 0;
    const rotationDelta = deltaX * DRAG_SENSITIVITY;
    setVelocity(prev => prev + rotationDelta);
    setTargetRotation(prev => prev + rotationDelta);
  }, [isDragging]);

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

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

  return (
    <group 
      ref={jarGroupRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {scene ? (
        <primitive 
          object={scene}
          scale={[1, 1, 1]}
          position={[0, 0, 0]}
        />
      ) : (
        <ProceduralJar />
      )}
      
      {/* Inner glow for fill level visualization */}
      <mesh position={[0, -0.3, 0]} scale={[0.8, fillLevel, 0.8]}>
        <cylinderGeometry args={[0.7, 0.8, 1.0, 16]} />
        <primitive object={glowMaterial} />
      </mesh>
    </group>
  );
};

// Fallback Three.js component instead of SVG
const JarFallback: React.FC = () => (
  <group>
    {/* Simple wireframe jar as loading indicator */}
    <mesh>
      <cylinderGeometry args={[0.8, 1.0, 2.0, 16, 1]} />
      <meshBasicMaterial color={0x666666} wireframe />
    </mesh>
    {/* Simple lid */}
    <mesh position={[0, 1.1, 0]}>
      <cylinderGeometry args={[0.85, 0.85, 0.1, 16]} />
      <meshBasicMaterial color={0x888888} wireframe />
    </mesh>
  </group>
);

// Main component with forwardRef for imperative methods
const JarHeroScene = forwardRef<JarHeroSceneRef, JarHeroSceneProps>(
  ({ theme = 'jar_theme_01', autoRotate = true, reducedMotion }, ref) => {
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = reducedMotion ?? prefersReducedMotion;
    
    const [currentTheme, setCurrentTheme] = useState(theme);
    const [fillLevel, setFillLevel] = useState(0.4);
    const [rotationEnabled, setRotationEnabled] = useState(autoRotate);

    // Keyboard controls
    useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.code === 'ArrowLeft') {
          event.preventDefault();
          // Rotate left 15 degrees
          const rotationDelta = THREE.MathUtils.degToRad(-KEYBOARD_ROTATION_DEGREES);
          // This would need to be passed to the JarModel component
          window.dispatchEvent(new CustomEvent('jarKeyboardRotate', { 
            detail: { delta: rotationDelta } 
          }));
        } else if (event.code === 'ArrowRight') {
          event.preventDefault();
          // Rotate right 15 degrees  
          const rotationDelta = THREE.MathUtils.degToRad(KEYBOARD_ROTATION_DEGREES);
          window.dispatchEvent(new CustomEvent('jarKeyboardRotate', { 
            detail: { delta: rotationDelta } 
          }));
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Expose imperative methods
    useImperativeHandle(ref, () => ({
      setTheme: (themeId: string) => {
        setCurrentTheme(themeId);
      },
      setFillLevel: (level: number) => {
        setFillLevel(Math.max(0, Math.min(1, level)));
      }
    }));

    // Performance settings
    const dpr = typeof window !== 'undefined' 
      ? [1, Math.min(window.devicePixelRatio, 2)] 
      : [1, 2];

    return (
      <div className="w-full h-full">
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
          aria-label="Jar carousel — use left and right arrow keys to rotate themes"
          tabIndex={0}
          className="focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {/* Lights and Environment */}
          <LightsAndEnv />

          {/* Jar Model */}
          <Suspense fallback={<JarFallback />}>
            <JarModel
              theme={currentTheme}
              autoRotate={rotationEnabled && !shouldReduceMotion}
              reducedMotion={shouldReduceMotion}
              fillLevel={fillLevel}
            />
          </Suspense>

          {/* Floating Notes */}
          <FloatingNotes
            reducedMotion={shouldReduceMotion}
          />
        </Canvas>

        {/* Accessibility controls outside canvas */}
        <div className="absolute top-4 right-4 flex gap-2">
          <button
            onClick={() => setRotationEnabled(!rotationEnabled)}
            className="bg-white/90 hover:bg-white text-gray-700 px-3 py-1 rounded-lg text-sm font-medium shadow-lg border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            aria-label="Toggle jar auto-rotation"
          >
            {rotationEnabled ? '⏸️' : '▶️'} Rotation
          </button>
        </div>

        {/* Screen reader instructions */}
        <div className="sr-only">
          <p>
            Interactive 3D gratitude jar. Use left and right arrow keys to manually rotate the jar, 
            or click and drag to spin it. The jar rotates automatically and floats gently unless 
            motion is reduced.
          </p>
        </div>
      </div>
    );
  }
);

JarHeroScene.displayName = 'JarHeroScene';

// Preload GLB models for better performance
useGLTF.preload('/glb/jar_theme_01.glb');

export default JarHeroScene;
export type { JarHeroSceneRef };
