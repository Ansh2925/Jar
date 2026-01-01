'use client';

import { useRef, useCallback, useEffect, MutableRefObject } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

// Global constants
const DELTA_MULTIPLIER = 0.008;
const VELOCITY_MULTIPLIER = 0.003;
const VELOCITY_DECAY = 0.95;
const KEYBOARD_ROTATION_DEG = 15;

interface UseInertiaDragReturn {
  ref: MutableRefObject<number>;
  onPointerDown: (event: any) => void;
  onPointerMove: (event: any) => void;
  onPointerUp: (event: any) => void;
  setRotationTarget: (rotation: number) => void;
}

export function useInertiaDrag(): UseInertiaDragReturn {
  const prefersReducedMotion = usePrefersReducedMotion();
  
  // Current rotation value (in radians)
  const rotationRef = useRef<number>(0);
  
  // Internal state refs
  const isDraggingRef = useRef<boolean>(false);
  const velocityRef = useRef<number>(0);
  const lastPointerXRef = useRef<number>(0);
  const animationIdRef = useRef<number | null>(null);
  
  // Animation loop for velocity decay
  const animate = useCallback(() => {
    if (Math.abs(velocityRef.current) < 0.0001) {
      velocityRef.current = 0;
      animationIdRef.current = null;
      return;
    }
    
    // Apply velocity to rotation
    rotationRef.current += velocityRef.current;
    
    // Decay velocity
    if (!prefersReducedMotion) {
      velocityRef.current *= VELOCITY_DECAY;
    } else {
      // Immediate stop for reduced motion
      velocityRef.current = 0;
    }
    
    // Continue animation if velocity is significant
    if (Math.abs(velocityRef.current) > 0.0001) {
      animationIdRef.current = requestAnimationFrame(animate);
    } else {
      animationIdRef.current = null;
    }
  }, [prefersReducedMotion]);
  
  // Start animation loop if not already running
  const startAnimation = useCallback(() => {
    if (animationIdRef.current === null && Math.abs(velocityRef.current) > 0.0001) {
      animationIdRef.current = requestAnimationFrame(animate);
    }
  }, [animate]);
  
  const onPointerDown = useCallback((event: any) => {
    // Try to prevent default if the method exists
    try {
      if (event && typeof event.preventDefault === 'function') {
        event.preventDefault();
      }
    } catch (error) {
      console.warn('preventDefault failed in onPointerDown:', error);
    }
    
    // Handle pointer capture if available
    try {
      const target = event.currentTarget as Element;
      if (target && 'setPointerCapture' in target && event.pointerId) {
        target.setPointerCapture(event.pointerId);
      }
    } catch (error) {
      console.warn('setPointerCapture failed:', error);
    }
    
    isDraggingRef.current = true;
    lastPointerXRef.current = event.clientX || 0;
    
    // Stop any ongoing velocity animation
    if (animationIdRef.current !== null) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }
    velocityRef.current = 0;
  }, []);
  
  const onPointerMove = useCallback((event: any) => {
    if (!isDraggingRef.current) return;
    
    // Try to prevent default if the method exists
    try {
      if (event && typeof event.preventDefault === 'function') {
        event.preventDefault();
      }
    } catch (error) {
      console.warn('preventDefault failed in onPointerMove:', error);
    }
    
    const deltaX = (event.clientX || 0) - lastPointerXRef.current;
    lastPointerXRef.current = event.clientX || 0;
    
    // Apply immediate rotation
    const rotationDelta = deltaX * DELTA_MULTIPLIER;
    rotationRef.current += rotationDelta;
    
    // Update velocity for inertia (unless reduced motion)
    if (!prefersReducedMotion) {
      velocityRef.current = deltaX * VELOCITY_MULTIPLIER;
    }
  }, [prefersReducedMotion]);
  
  const onPointerUp = useCallback((event: any) => {
    // Try to prevent default if the method exists
    try {
      if (event && typeof event.preventDefault === 'function') {
        event.preventDefault();
      }
    } catch (error) {
      console.warn('preventDefault failed in onPointerUp:', error);
    }
    
    // Handle pointer capture release if available
    try {
      const target = event.currentTarget as Element;
      if (target && 'releasePointerCapture' in target && event.pointerId) {
        target.releasePointerCapture(event.pointerId);
      }
    } catch (error) {
      console.warn('releasePointerCapture failed:', error);
    }
    
    isDraggingRef.current = false;
    
    // Start inertia animation if there's velocity
    if (!prefersReducedMotion && Math.abs(velocityRef.current) > 0.0001) {
      startAnimation();
    } else {
      // For reduced motion, stop immediately
      velocityRef.current = 0;
    }
  }, [prefersReducedMotion, startAnimation]);
  
  const setRotationTarget = useCallback((rotation: number) => {
    // Stop any ongoing animation
    if (animationIdRef.current !== null) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }
    
    if (prefersReducedMotion) {
      // Immediate rotation for reduced motion
      rotationRef.current = rotation;
      velocityRef.current = 0;
    } else {
      // Smooth transition by setting velocity towards target
      const diff = rotation - rotationRef.current;
      velocityRef.current = diff * 0.1; // Adjust multiplier for smoothness
      startAnimation();
    }
  }, [prefersReducedMotion, startAnimation]);
  
  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'ArrowLeft') {
        event.preventDefault();
        const rotationDelta = -KEYBOARD_ROTATION_DEG * (Math.PI / 180); // Convert to radians
        
        if (prefersReducedMotion) {
          rotationRef.current += rotationDelta;
        } else {
          velocityRef.current += rotationDelta * 0.3; // Add some velocity for smooth rotation
          startAnimation();
        }
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        const rotationDelta = KEYBOARD_ROTATION_DEG * (Math.PI / 180); // Convert to radians
        
        if (prefersReducedMotion) {
          rotationRef.current += rotationDelta;
        } else {
          velocityRef.current += rotationDelta * 0.3; // Add some velocity for smooth rotation
          startAnimation();
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [prefersReducedMotion, startAnimation]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationIdRef.current !== null) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, []);
  
  return {
    ref: rotationRef,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    setRotationTarget,
  };
}

export default useInertiaDrag;
