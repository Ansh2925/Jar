'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Data model - exact as specified
export type Note = {
  id: string;
  text?: string;
  color?: string;
  isAd?: boolean;         // if true this is an ad note
  adId?: string;          // optional ad creative id
  width?: number;         // px
  height?: number;        // px
}

interface FloatingNoteState extends Note {
  x: number;
  y: number;
  vx: number;              // velocity x
  vy: number;              // velocity y
  rotation: number;
  rotationSpeed: number;
  scale: number;
  opacity: number;
  zIndex: number;
}

export interface FloatingNotesGlobalProps {
  notes?: Note[];
  maxNotes?: number;       // max simultaneous notes (default: 12)
  onNoteClick?: (note: Note) => void;
  enableInteraction?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

// Performance constants
const ANIMATION_CONSTANTS = {
  // Base speeds (pixels per frame at 60fps)
  BASE_SPEED_MIN: 0.3,
  BASE_SPEED_MAX: 0.8,
  AD_SPEED_MIN: 0.15,      // Ads move slower for attention
  AD_SPEED_MAX: 0.4,
  
  // Sizes
  REGULAR_NOTE_WIDTH: 140,
  REGULAR_NOTE_HEIGHT: 80,
  AD_NOTE_WIDTH: 200,      // Larger for ads
  AD_NOTE_HEIGHT: 120,
  
  BOUNDARY_PADDING: 50,    // px from viewport edges
  
  // Visual effects
  ROTATION_SPEED_MIN: -0.5,
  ROTATION_SPEED_MAX: 0.5,
  SCALE_MIN: 0.8,
  SCALE_MAX: 1.2,
  AD_SCALE_MIN: 1.0,       // Ads are consistently larger
  AD_SCALE_MAX: 1.4,
  
  // Z-index layering - negative values to appear behind content
  REGULAR_Z_INDEX: -5,
  AD_Z_INDEX: -3,          // Ads appear above regular notes but still behind content
} as const;

const FloatingNotesGlobal: React.FC<FloatingNotesGlobalProps> = ({
  notes = [],
  maxNotes = 6,  // Reduced default to prevent performance issues
  onNoteClick,
  enableInteraction = true,
  className = '',
  style = {}
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [floatingNotes, setFloatingNotes] = useState<FloatingNoteState[]>([]);
  const [viewportSize, setViewportSize] = useState({ width: 1920, height: 1080 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const animationFrameRef = useRef<number | undefined>(undefined);

  // Sample default notes if none provided
  const defaultNotes: Note[] = [
    { id: '1', text: 'Grateful for sunshine ☀️', color: '#fef3c7' },
    { id: '2', text: 'Family dinner joy 🍽️', color: '#ddd6fe' },
    { id: '3', text: 'Morning coffee bliss ☕', color: '#fecaca' },
    { id: '4', text: 'Friend\'s kind words 💝', color: '#d1fae5' },
    { id: '5', text: 'Peaceful nature walk 🌿', color: '#bfdbfe' },
  ];

  const notesToShow = notes.length > 0 ? notes : defaultNotes;

  // Detect reduced motion preference
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mediaQuery.matches);
      
      const handleChange = (event: MediaQueryListEvent) => {
        setPrefersReducedMotion(event.matches);
      };
      
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, []);

  // Track viewport size for boundary calculations
  useEffect(() => {
    const updateViewportSize = () => {
      setViewportSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    if (typeof window !== 'undefined') {
      updateViewportSize();
      window.addEventListener('resize', updateViewportSize);
      return () => window.removeEventListener('resize', updateViewportSize);
    }
  }, []);

  // Initialize floating notes from props
  useEffect(() => {
    if (prefersReducedMotion) {
      setFloatingNotes([]);
      return;
    }

    const { width, height } = viewportSize;
    const { BOUNDARY_PADDING } = ANIMATION_CONSTANTS;
    
    // Debug logging
    console.log('FloatingNotesGlobal - notesToShow:', notesToShow);
    console.log('FloatingNotesGlobal - maxNotes:', maxNotes);
    console.log('FloatingNotesGlobal - ad notes:', notesToShow.filter(n => n.isAd));
    
    const initializedNotes = notesToShow.slice(0, maxNotes).map((note) => {
      const isAd = note.isAd || false;
      
      console.log(`Initializing note: ${note.text}, isAd: ${isAd}`);
      
      // Generate starting position
      const startX = BOUNDARY_PADDING + Math.random() * Math.max(0, width - 2 * BOUNDARY_PADDING);
      const startY = BOUNDARY_PADDING + Math.random() * Math.max(0, height - 2 * BOUNDARY_PADDING);
      
      // Speed based on ad status
      const speedMin = isAd ? ANIMATION_CONSTANTS.AD_SPEED_MIN : ANIMATION_CONSTANTS.BASE_SPEED_MIN;
      const speedMax = isAd ? ANIMATION_CONSTANTS.AD_SPEED_MAX : ANIMATION_CONSTANTS.BASE_SPEED_MAX;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      
      // Random direction
      const angle = Math.random() * Math.PI * 2;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      
      // Scale based on ad status
      const scaleMin = isAd ? ANIMATION_CONSTANTS.AD_SCALE_MIN : ANIMATION_CONSTANTS.SCALE_MIN;
      const scaleMax = isAd ? ANIMATION_CONSTANTS.AD_SCALE_MAX : ANIMATION_CONSTANTS.SCALE_MAX;
      
      return {
        ...note,
        x: startX,
        y: startY,
        vx,
        vy,
        rotation: Math.random() * 360,
        rotationSpeed: ANIMATION_CONSTANTS.ROTATION_SPEED_MIN + 
                       Math.random() * (ANIMATION_CONSTANTS.ROTATION_SPEED_MAX - ANIMATION_CONSTANTS.ROTATION_SPEED_MIN),
        scale: scaleMin + Math.random() * (scaleMax - scaleMin),
        opacity: 0.7 + Math.random() * 0.2,
        zIndex: isAd ? ANIMATION_CONSTANTS.AD_Z_INDEX : ANIMATION_CONSTANTS.REGULAR_Z_INDEX
      };
    });

    setFloatingNotes(initializedNotes);
  }, [notesToShow.length, maxNotes, prefersReducedMotion, viewportSize.width, viewportSize.height]);

  // Animation loop - simplified to prevent infinite loops
  useEffect(() => {
    if (prefersReducedMotion || floatingNotes.length === 0) {
      return;
    }

    let mounted = true;

    const animate = () => {
      if (!mounted) return;

      setFloatingNotes(prevNotes => {
        if (prevNotes.length === 0) return prevNotes;

        return prevNotes.map(note => {
          let newX = note.x + note.vx;
          let newY = note.y + note.vy;
          let newVx = note.vx;
          let newVy = note.vy;
          
          // Boundary detection with bounce
          const { width, height } = viewportSize;
          const { BOUNDARY_PADDING } = ANIMATION_CONSTANTS;
          
          if (newX <= BOUNDARY_PADDING || newX >= width - BOUNDARY_PADDING) {
            newVx = -newVx;
            newX = Math.max(BOUNDARY_PADDING, Math.min(width - BOUNDARY_PADDING, newX));
          }
          
          if (newY <= BOUNDARY_PADDING || newY >= height - BOUNDARY_PADDING) {
            newVy = -newVy;
            newY = Math.max(BOUNDARY_PADDING, Math.min(height - BOUNDARY_PADDING, newY));
          }
          
          return {
            ...note,
            x: newX,
            y: newY,
            vx: newVx,
            vy: newVy,
            rotation: note.rotation + note.rotationSpeed,
          };
        });
      });

      if (mounted) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      mounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [floatingNotes.length, prefersReducedMotion, viewportSize.width, viewportSize.height]);

  // Click handler
  const handleNoteClick = useCallback((note: FloatingNoteState, event: React.MouseEvent) => {
    if (!enableInteraction || !onNoteClick) return;
    
    event.preventDefault();
    event.stopPropagation();
    onNoteClick(note);
    
    // Ad tracking example
    if (note.isAd && note.adId) {
      console.log(`Ad clicked: ${note.adId}`);
    }
  }, [enableInteraction, onNoteClick]);

  // Don't render if reduced motion is preferred
  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 pointer-events-none -z-10 ${className}`}
      style={style}
      role="presentation"
      aria-hidden="true"
    >
      <AnimatePresence>
        {floatingNotes.map((note) => {
          const isAd = note.isAd || false;
          const noteWidth = note.width || (isAd ? ANIMATION_CONSTANTS.AD_NOTE_WIDTH : ANIMATION_CONSTANTS.REGULAR_NOTE_WIDTH);
          const noteHeight = note.height || (isAd ? ANIMATION_CONSTANTS.AD_NOTE_HEIGHT : ANIMATION_CONSTANTS.REGULAR_NOTE_HEIGHT);
          
          return (
            <motion.div
              key={note.id}
              className={`absolute ${enableInteraction ? 'pointer-events-auto cursor-pointer hover:scale-110' : 'pointer-events-none'} transition-transform duration-200`}
              style={{
                left: note.x - noteWidth / 2,
                top: note.y - noteHeight / 2,
                width: noteWidth,
                height: noteHeight,
                transform: `rotate(${note.rotation}deg) scale(${note.scale})`,
                zIndex: note.zIndex,
                opacity: note.opacity,
                willChange: 'transform', // GPU optimization hint
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ 
                opacity: note.opacity,
                scale: note.scale
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => handleNoteClick(note, e)}
            >
              <div
                className={`w-full h-full rounded-lg shadow-lg backdrop-blur-sm border-2 border-white/20 flex items-center justify-center text-center p-3 ${
                  isAd ? 'bg-gradient-to-br from-blue-400/90 to-purple-500/90' : 'bg-white/90'
                }`}
                style={{
                  backgroundColor: !isAd ? (note.color || '#fbbf24') : undefined,
                  color: isAd ? '#ffffff' : '#1f2937',
                  fontSize: isAd ? '16px' : '14px',
                  fontWeight: isAd ? '600' : '500'
                }}
              >
                <div className="truncate leading-tight">
                  {isAd && '⭐ '}
                  {note.text || (isAd ? 'Premium Content' : 'Gratitude')}
                  {isAd && ' ⭐'}
                </div>
              </div>
              
              {/* Ad indicator */}
              {isAd && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-xs">
                  💎
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default FloatingNotesGlobal;