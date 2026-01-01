import React, { useRef, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

interface LightsAndEnvProps {
  onEnvMapReady?: (envMap: THREE.Texture) => void;
  intensity?: number;
}

const LightsAndEnv: React.FC<LightsAndEnvProps> = ({ 
  onEnvMapReady,
  intensity = 1 
}) => {
  const { scene, gl } = useThree();
  const envMapRef = useRef<THREE.Texture | null>(null);

  // Load HDR environment map
  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    pmremGenerator.compileEquirectangularShader();

    // Try to load environment texture
    const loader = new RGBELoader();
    loader.load(
      '/assets/env/env_small.hdr',
      (texture: THREE.DataTexture) => {
        const envMap = pmremGenerator.fromEquirectangular(texture).texture;
        envMapRef.current = envMap;
        scene.environment = envMap;
        texture.dispose();
        pmremGenerator.dispose();
        
        if (onEnvMapReady) {
          onEnvMapReady(envMap);
        }
      },
      undefined,
      (error: unknown) => {
        console.warn('Failed to load HDR environment, using fallback:', error);
        // Fallback to preset environment
      }
    );

    return () => {
      pmremGenerator.dispose();
    };
  }, [gl, scene, onEnvMapReady]);

  return (
    <>
      {/* Ambient light for overall illumination */}
      <ambientLight intensity={0.4 * intensity} />
      
      {/* Main directional light with shadows */}
      <directionalLight
        position={[10, 10, 5]}
        intensity={1.2 * intensity}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      
      {/* Fill light for softer shadows */}
      <directionalLight
        position={[-5, 5, -5]}
        intensity={0.3 * intensity}
        color="#ffffff"
      />
      
      {/* Accent lights for jar highlights */}
      <pointLight
        position={[5, 0, 5]}
        intensity={0.3 * intensity}
        color="#4A90E2"
        distance={15}
      />
      
      <pointLight
        position={[-5, 2, 5]}
        intensity={0.2 * intensity}
        color="#FFB74D"
        distance={12}
      />
      
      {/* Environment fallback */}
      <Environment
        preset="city"
        background={false}
        resolution={256}
        blur={0.8}
      />
    </>
  );
};

export default LightsAndEnv;
