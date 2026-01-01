'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import * as THREE from 'three';
import useAppStore from '../../store/useAppStore';

// Types
interface FloatingNotesProps {
  reducedMotion?: boolean;
}

interface FloatingNoteInstance {
  id: number;
  position: THREE.Vector3;
  basePosition: THREE.Vector3;
  rotation: number;
  speed: number;
  opacity: number;
  radius: number;
  height: number;
  content: string;
}

// Single Note Component
const FloatingNote: React.FC<{ 
  instance: FloatingNoteInstance; 
  index: number;
  reducedMotion: boolean;
}> = ({ instance, index, reducedMotion }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;
    
    const time = state.clock.elapsedTime;
    
    // Revolve around jar in a circular motion
    const angle = (time * instance.speed + index * 0.5) % (Math.PI * 2);
    const radius = instance.radius + Math.sin(time * 0.3 + index) * 10;
    
    // Calculate position around jar
    groupRef.current.position.x = Math.cos(angle) * radius;
    groupRef.current.position.y = instance.basePosition.y + Math.sin(time * 0.2 + index) * instance.height;
    groupRef.current.position.z = Math.sin(angle) * radius;
    
    // Gentle rotation
    groupRef.current.rotation.z = Math.sin(time * 0.1 + index) * 0.1;
    
    // Face camera (billboard effect)
    groupRef.current.lookAt(state.camera.position);
  });

  return (
    <Billboard ref={groupRef} position={instance.basePosition}>
      <mesh>
        <planeGeometry args={[12, 8]} />
        <meshLambertMaterial
          color="#ffffff"
          transparent
          opacity={instance.opacity}
          side={THREE.DoubleSide}
        />
        <Text
          position={[0, 0, 0.01]}
          fontSize={1.2}
          color="#4b5563"
          anchorX="center"
          anchorY="middle"
          maxWidth={10}
          textAlign="center"
        >
          {instance.content}
        </Text>
      </mesh>
    </Billboard>
  );
};

// Main FloatingNotes Component
const FloatingNotes: React.FC<FloatingNotesProps> = ({ 
  reducedMotion = false 
}) => {
  // Get accessibility settings and notes from store
  const settings = useAppStore((state) => state.settings);
  const storeNotes = useAppStore((state) => state.notes);
  
  // Use reduced motion from settings if not explicitly provided
  const shouldReduceMotion = reducedMotion || settings.reducedMotion;
  
  // Generate floating note instances based on actual store notes
  const noteInstances = useMemo(() => {
    const instances: FloatingNoteInstance[] = [];
    const baseNoteCount = shouldReduceMotion ? 8 : 15;
    const actualNotes = storeNotes.slice(0, baseNoteCount);
    
    // If we don't have enough notes, add some placeholder ones
    const notesToShow = [...actualNotes];
    while (notesToShow.length < baseNoteCount) {
      notesToShow.push({
        id: `placeholder-${notesToShow.length}`,
        content: 'gratitude',
        type: 'square' as const,
        jarId: 'default',
        timestamp: Date.now()
      });
    }
    
    notesToShow.forEach((note, index) => {
      const angle = (index / notesToShow.length) * Math.PI * 2;
      const radius = 80 + (index % 3) * 30; // Varied radius for depth
      const height = 20 + (index % 4) * 15; // Varied vertical movement
      
      instances.push({
        id: index,
        content: note.content.length > 20 
          ? `${note.content.substring(0, 20)}...` 
          : note.content,
        position: new THREE.Vector3(
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 100,
          Math.sin(angle) * radius
        ),
        basePosition: new THREE.Vector3(
          Math.cos(angle) * radius,
          (index % 2 === 0 ? 20 : -20) + (Math.random() - 0.5) * 40,
          Math.sin(angle) * radius
        ),
        rotation: Math.random() * Math.PI * 2,
        speed: shouldReduceMotion ? 0 : 0.3 + Math.random() * 0.4,
        opacity: 0.7 + Math.random() * 0.3,
        radius: radius,
        height: height
      });
    });
    
    return instances;
  }, [shouldReduceMotion, storeNotes]);

  if (shouldReduceMotion) {
    // Static notes for reduced motion
    return (
      <group>
        {noteInstances.map((instance, index) => (
          <Billboard key={instance.id} position={instance.basePosition}>
            <mesh>
              <planeGeometry args={[12, 8]} />
              <meshLambertMaterial
                color="#ffffff"
                transparent
                opacity={instance.opacity * 0.6}
                side={THREE.DoubleSide}
              />
              <Text
                position={[0, 0, 0.01]}
                fontSize={1.2}
                color="#6b7280"
                anchorX="center"
                anchorY="middle"
                maxWidth={10}
                textAlign="center"
              >
                {instance.content}
              </Text>
            </mesh>
          </Billboard>
        ))}
      </group>
    );
  }

  return (
    <group>
      {noteInstances.map((instance, index) => (
        <FloatingNote
          key={instance.id}
          instance={instance}
          index={index}
          reducedMotion={shouldReduceMotion}
        />
      ))}
    </group>
  );
};

export default FloatingNotes;
export type { FloatingNotesProps };
