import React, { useRef, useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface GLBJarModelProps {
  theme?: string;
  fillLevel: number; // 0-1
  envMap?: THREE.Texture | null;
  scale?: [number, number, number];
  glbPath?: string;
}

const GLBJarModel: React.FC<GLBJarModelProps> = ({
  theme = 'jar_theme_01',
  fillLevel,
  envMap,
  scale = [1, 1, 1],
  glbPath = '/assets/glb/jar.glb'
}) => {
  const groupRef = useRef<THREE.Group>(null!);
  const liquidMeshRef = useRef<THREE.Mesh | null>(null);
  const innerGlowRef = useRef<THREE.Mesh | null>(null);
  const targetFillLevel = useRef(fillLevel);
  const currentFillLevel = useRef(fillLevel);

  // Load GLB model
  const { scene } = useGLTF(glbPath);

  // Create glass material with physical properties
  const glassMaterial = useMemo(() => {
    const material = new THREE.MeshPhysicalMaterial({
      transmission: 1,
      thickness: 0.6,
      roughness: 0.06,
      ior: 1.45,
      clearcoat: 0.15,
      envMapIntensity: 1.2,
      color: getThemeColor(theme),
      metalness: 0,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    
    if (envMap) {
      material.envMap = envMap;
    }
    
    return material;
  }, [envMap, theme]);

  // Create inner glow material
  const innerGlowMaterial = useMemo(() => {
    return new THREE.MeshLambertMaterial({
      color: getThemeGlowColor(theme),
      emissive: getThemeGlowColor(theme),
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
    });
  }, [theme]);

  // Theme color mapping
  function getThemeColor(themeId: string): number {
    const themeColors = {
      jar_theme_01: 0xffffff, // Clear glass
      jar_theme_02: 0x87ceeb, // Light blue
      jar_theme_03: 0xffd700, // Gold
      jar_theme_04: 0xff69b4, // Pink
    };
    return themeColors[themeId as keyof typeof themeColors] || 0xffffff;
  }

  function getThemeGlowColor(themeId: string): number {
    const glowColors = {
      jar_theme_01: 0x4a90e2, // Blue glow
      jar_theme_02: 0x5bc0de, // Cyan glow
      jar_theme_03: 0xf0ad4e, // Amber glow
      jar_theme_04: 0xd63384, // Pink glow
    };
    return glowColors[themeId as keyof typeof glowColors] || 0x4a90e2;
  }

  // Process loaded GLB scene
  useEffect(() => {
    if (!scene || !groupRef.current) return;

    // Clear existing children
    groupRef.current.clear();

    // Clone the scene to avoid modifying the original
    const clonedScene = scene.clone();
    
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const meshName = child.name.toLowerCase();
        
        // Apply glass material to jar meshes
        if (meshName.includes('jar') || meshName.includes('glass') || meshName.includes('body')) {
          child.material = glassMaterial;
          child.castShadow = true;
          child.receiveShadow = true;
        }
        
        // Handle liquid mesh separately
        if (meshName.includes('liquid') || meshName.includes('fluid') || meshName.includes('water')) {
          liquidMeshRef.current = child;
          child.visible = fillLevel > 0;
          
          // Create liquid material
          const liquidMaterial = new THREE.MeshPhysicalMaterial({
            color: getThemeColor(theme),
            transparent: true,
            opacity: 0.6,
            transmission: 0.8,
            thickness: 0.2,
            roughness: 0.1,
            metalness: 0,
          });
          child.material = liquidMaterial;
        }
        
        // Create inner glow mesh from first jar mesh found
        if (!innerGlowRef.current && (meshName.includes('jar') || meshName.includes('glass'))) {
          const glowGeometry = child.geometry.clone();
          const glowMesh = new THREE.Mesh(glowGeometry, innerGlowMaterial);
          glowMesh.scale.set(0.98, 0.98, 0.98); // Slightly smaller for inner glow
          innerGlowRef.current = glowMesh;
          groupRef.current.add(glowMesh);
        }
      }
    });

    // Add the processed scene to our group
    groupRef.current.add(clonedScene);
  }, [scene, glassMaterial, innerGlowMaterial, theme, fillLevel]);

  // Update fill level tracking
  useEffect(() => {
    targetFillLevel.current = fillLevel;
  }, [fillLevel]);

  // Animation loop for smooth transitions
  useFrame((_, delta) => {
    // Smooth fill level interpolation (lerp)
    const lerpSpeed = 2.0; // Adjust for faster/slower transitions
    currentFillLevel.current = THREE.MathUtils.lerp(
      currentFillLevel.current,
      targetFillLevel.current,
      delta * lerpSpeed
    );

    // Update liquid mesh scale
    if (liquidMeshRef.current) {
      const mesh = liquidMeshRef.current;
      mesh.visible = currentFillLevel.current > 0;
      
      if (mesh.visible) {
        // Scale Y-axis based on fill level
        mesh.scale.y = currentFillLevel.current;
        
        // Adjust position to keep liquid bottom aligned
        const originalHeight = 1; // Assume original liquid height is 1 unit
        const scaledHeight = originalHeight * currentFillLevel.current;
        const yOffset = (originalHeight - scaledHeight) / 2;
        mesh.position.y = mesh.userData.originalY || 0;
        mesh.position.y -= yOffset;
      }
    }

    // Update inner glow intensity
    if (innerGlowRef.current && innerGlowMaterial) {
      const glowIntensity = currentFillLevel.current * 0.3; // Max opacity of 0.3
      innerGlowMaterial.opacity = glowIntensity;
      
      // Update emissive intensity for subtle inner glow
      const emissiveIntensity = currentFillLevel.current * 0.1;
      innerGlowMaterial.emissiveIntensity = emissiveIntensity;
    }
  });

  return (
    <group
      ref={groupRef}
      scale={scale}
      castShadow
      receiveShadow
    />
  );
};

// Preload function for better performance
export const preloadGLBJar = (path: string = '/assets/glb/jar.glb') => {
  useGLTF.preload(path);
};

export default GLBJarModel;
