import React, { useRef, useMemo, forwardRef, useImperativeHandle, useCallback, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface JarModelProps {
  theme?: string;
  autoRotate?: boolean;
  reducedMotion?: boolean;
  envMap?: THREE.Texture | null;
  fillLevel?: number;
}

interface JarModelRef {
  setTheme: (themeId: string) => void;
  setFillLevel: (level: number) => void;
  group: THREE.Group;
}

const JarModel = forwardRef<JarModelRef, JarModelProps>(({
  theme = 'jar_theme_01',
  autoRotate = true,
  reducedMotion,
  envMap,
  fillLevel = 0.3
}, ref) => {
  const groupRef = useRef<THREE.Group>(null!);
  const prefersReducedMotion = usePrefersReducedMotion();
  const shouldReduceMotion = reducedMotion ?? prefersReducedMotion;
  const [useProceduralJar, setUseProceduralJar] = useState(false);
  
  // Animation state
  const rotationRef = useRef(0);
  const isDraggingRef = useRef(false);
  const timeRef = useRef(0);
  
  // Drag state
  const dragState = useRef({
    isPointerDown: false,
    lastPointerX: 0,
    velocity: 0,
    inertia: 0.95
  });

  // Load GLB model with proper error handling
  const gltfPath = `/glb/${theme}.glb`;
  const gltf = useGLTF(gltfPath);
  
  // Track loading state
  useEffect(() => {
    if (gltf && gltf.scene) {
      console.log(`GLB model loaded successfully for theme '${theme}'`);
      console.log('Available nodes:', Object.keys(gltf.nodes || {}));
      console.log('Available materials:', Object.keys(gltf.materials || {}));
      setUseProceduralJar(false);
    } else {
      console.warn(`GLB model failed to load for theme '${theme}', using procedural fallback`);
      setUseProceduralJar(true);
    }
  }, [gltf, theme]);

  // Create glass material with exact specifications
  const glassMaterial = useMemo(() => {
    const material = new THREE.MeshPhysicalMaterial({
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
    
    if (envMap) {
      material.envMap = envMap;
    }
    
    return material;
  }, [envMap]);

  // Apply materials and setup to loaded GLB model
  useEffect(() => {
    if (gltf?.scene && !useProceduralJar) {
      const scene = gltf.scene;
      
      // Log available nodes and materials for debugging
      console.log('Available nodes:', Object.keys(gltf.nodes || {}));
      console.log('Available materials:', Object.keys(gltf.materials || {}));
      
      // Traverse and apply materials
      scene.traverse((child: any) => {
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
    }
  }, [gltf?.scene, gltf?.nodes, gltf?.materials, glassMaterial, useProceduralJar]);

  // Theme switching function
  const setTheme = useCallback((themeId: string) => {
    const themeColors = {
      jar_theme_01: 0xffffff, // Clear glass
      jar_theme_02: 0x87ceeb, // Light blue
      jar_theme_03: 0xffd700, // Gold
      jar_theme_04: 0xff69b4, // Pink
    };
    
    if (glassMaterial && themeColors[themeId as keyof typeof themeColors]) {
      glassMaterial.color.setHex(themeColors[themeId as keyof typeof themeColors]);
    }
  }, [glassMaterial]);

  // Fill level adjustment
  const setFillLevel = useCallback((level: number) => {
    console.log('Fill level set to:', level);
  }, []);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    setTheme,
    setFillLevel,
    group: groupRef.current,
  }), [setTheme, setFillLevel]);

  // Pointer event handlers for drag rotation
  const handlePointerDown = useCallback((event: any) => {
    dragState.current.isPointerDown = true;
    dragState.current.lastPointerX = event.clientX;
    dragState.current.velocity = 0;
    isDraggingRef.current = true;
    event.target.setPointerCapture?.(event.pointerId);
  }, []);

  const handlePointerMove = useCallback((event: any) => {
    if (dragState.current.isPointerDown) {
      const deltaX = (event.clientX - dragState.current.lastPointerX) * 0.01;
      dragState.current.velocity = deltaX;
      rotationRef.current += deltaX;
      dragState.current.lastPointerX = event.clientX;
    }
  }, []);

  const handlePointerUp = useCallback((event: any) => {
    dragState.current.isPointerDown = false;
    isDraggingRef.current = false;
    event.target.releasePointerCapture?.(event.pointerId);
  }, []);

  // Keyboard controls
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'ArrowLeft') {
        rotationRef.current -= Math.PI / 12; // 15 degrees
        dragState.current.velocity = -0.3;
      } else if (event.code === 'ArrowRight') {
        rotationRef.current += Math.PI / 12; // 15 degrees
        dragState.current.velocity = 0.3;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Animation loop
  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    timeRef.current += delta;
    
    // Auto-rotation (12s full rotation)
    if (autoRotate && !shouldReduceMotion && !isDraggingRef.current) {
      const autoRotationSpeed = (Math.PI * 2) / 12; // 12 seconds per full rotation
      rotationRef.current += autoRotationSpeed * delta;
    }
    
    // Apply inertia when not dragging
    if (!dragState.current.isPointerDown) {
      rotationRef.current += dragState.current.velocity * delta;
      dragState.current.velocity *= dragState.current.inertia;
      
      // Stop very small velocities
      if (Math.abs(dragState.current.velocity) < 0.001) {
        dragState.current.velocity = 0;
      }
    }
    
    // Apply rotation
    groupRef.current.rotation.y = rotationRef.current;
    
    // Floating animation (6s period, 12px amplitude)
    if (!shouldReduceMotion) {
      const floatAmplitude = 0.012; // 12px in meters (assuming 1 unit = 1m)
      const floatPeriod = 6; // 6 seconds
      const floatOffset = Math.sin(timeRef.current * (Math.PI * 2) / floatPeriod) * floatAmplitude;
      groupRef.current.position.y = floatOffset;
    }
  });

  // Procedural jar fallback
  const ProceduralJar: React.FC = () => {
    // Create procedural jar geometry
    const jarGeometry = useMemo(() => {
      const points: THREE.Vector2[] = [];
      // Bottom curve
      for (let i = 0; i <= 10; i++) {
        const x = 1.2 + Math.sin(i * 0.1) * 0.1;
        const y = -1 + (i / 10) * 0.3;
        points.push(new THREE.Vector2(x, y));
      }
      // Main body
      for (let i = 0; i <= 20; i++) {
        const x = 1.2;
        const y = -0.7 + (i / 20) * 1.2;
        points.push(new THREE.Vector2(x, y));
      }
      // Neck
      for (let i = 0; i <= 8; i++) {
        const x = 1.2 - (i / 8) * 0.5;
        const y = 0.5 + (i / 8) * 0.3;
        points.push(new THREE.Vector2(x, y));
      }
      
      return new THREE.LatheGeometry(points, 32);
    }, []);

    return (
      <>
        {/* Main jar */}
        <mesh 
          geometry={jarGeometry} 
          material={glassMaterial} 
          castShadow 
          receiveShadow 
        />
        
        {/* Jar lid */}
        <mesh position={[0, 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.8, 0.9, 0.1, 32]} />
          <meshStandardMaterial 
            color={0x8b4513}
            metalness={0.3}
            roughness={0.7}
          />
        </mesh>
        
        {/* Lid handle */}
        <mesh position={[0, 0.9, 0]} castShadow>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial 
            color={0x8b4513}
            metalness={0.3}
            roughness={0.7}
          />
        </mesh>
      </>
    );
  };

  return (
    <group 
      ref={groupRef} 
      position={[0, 0, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* GLB Model or Procedural Fallback */}
      {gltf?.scene && !useProceduralJar ? (
        <primitive 
          object={gltf.scene}
          scale={[1, 1, 1]}
          position={[0, 0, 0]}
        />
      ) : (
        <ProceduralJar />
      )}      {/* Inner glow for fill level visualization */}
      <mesh position={[0, -0.3, 0]} scale={[0.8, fillLevel, 0.8]}>
        <cylinderGeometry args={[0.7, 0.8, 1.0, 16]} />
        <meshLambertMaterial 
          emissive={new THREE.Color(0xfff2e6)}
          emissiveIntensity={0.2 + fillLevel * 0.8}
          transparent
          opacity={0.4}
        />
      </mesh>
      
      {/* Ground plane for shadows */}
      <mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, -2, 0]}
        receiveShadow
      >
        <planeGeometry args={[10, 10]} />
        <shadowMaterial transparent opacity={0.15} />
      </mesh>
    </group>
  );
});

JarModel.displayName = 'JarModel';

// Preload the GLB model for better performance
useGLTF.preload('/glb/jar_theme_01.glb');

export default JarModel;
