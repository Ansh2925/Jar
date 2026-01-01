'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Types
interface JarNote {
  id: string;
  text?: string;
  color?: string;
  angleDeg?: number;
  radiusPct?: number;
  speed?: number;
}

interface Jar2DProps {
  fillLevel?: number;
  notes?: Array<JarNote>;
  onNoteClick?: (note: JarNote) => void;
  interactive?: boolean;
  showRotationButton?: boolean;
  ariaLabel?: string;
}

interface FloatingNoteState extends JarNote {
  x: number;
  y: number;
  currentAngle: number;
  animationId?: number;
}

const Jar2D: React.FC<Jar2DProps> = ({
  fillLevel = 0.4,
  notes = [],
  onNoteClick,
  interactive = true,
  showRotationButton = false,
  ariaLabel = "Interactive gratitude jar"
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [floatingNotes, setFloatingNotes] = useState<FloatingNoteState[]>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const animationFrameRefs = useRef<Set<number>>(new Set());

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

  // Initialize floating notes
  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const centerX = container.offsetWidth / 2;
    const centerY = container.offsetHeight / 2;

    const initializedNotes = notes.map((note, index) => {
      const angleDeg = note.angleDeg ?? (index * 30) % 360;
      const radiusPct = note.radiusPct ?? (120 + (index % 3) * 20);
      const speed = note.speed ?? (0.5 + (index % 3) * 0.3);
      
      const currentAngle = (angleDeg * Math.PI) / 180;
      const radius = (radiusPct / 100) * Math.min(centerX, centerY);
      
      return {
        ...note,
        currentAngle,
        angleDeg,
        radiusPct,
        speed,
        x: centerX + Math.cos(currentAngle) * radius,
        y: centerY + Math.sin(currentAngle) * radius,
      };
    });

    setFloatingNotes(initializedNotes);
  }, [notes]);

  // Animation loop for orbiting notes
  useEffect(() => {
    if (prefersReducedMotion || floatingNotes.length === 0 || !containerRef.current) return;

    const container = containerRef.current;
    const centerX = container.offsetWidth / 2;
    const centerY = container.offsetHeight / 2;

    const animateNotes = () => {
      setFloatingNotes(prevNotes => 
        prevNotes.map(note => {
          const newAngle = note.currentAngle + (note.speed! * 0.005);
          const radius = (note.radiusPct! / 100) * Math.min(centerX, centerY);
          
          return {
            ...note,
            currentAngle: newAngle,
            x: centerX + Math.cos(newAngle) * radius,
            y: centerY + Math.sin(newAngle) * radius,
          };
        })
      );

      const animationId = requestAnimationFrame(animateNotes);
      animationFrameRefs.current.add(animationId);
    };

    const initialAnimationId = requestAnimationFrame(animateNotes);
    animationFrameRefs.current.add(initialAnimationId);

    return () => {
      animationFrameRefs.current.forEach(id => cancelAnimationFrame(id));
      animationFrameRefs.current.clear();
    };
  }, [floatingNotes.length, prefersReducedMotion]);

  const handleNoteClick = useCallback((note: FloatingNoteState, event: React.MouseEvent | React.KeyboardEvent) => {
    if (!interactive || !onNoteClick) return;
    
    event.preventDefault();
    event.stopPropagation();
    onNoteClick(note);
  }, [interactive, onNoteClick]);

  const handleNoteKeyDown = useCallback((note: FloatingNoteState, event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      handleNoteClick(note, event);
    }
  }, [handleNoteClick]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      animationFrameRefs.current.forEach(id => cancelAnimationFrame(id));
    };
  }, []);

  const jarColors = {
    glass: '#f0f9ff',
    glassBorder: '#0ea5e9',
    lid: '#374151',
    lidBorder: '#1f2937',
    fill: fillLevel > 0.7 ? '#fbbf24' : fillLevel > 0.4 ? '#f59e0b' : '#d97706',
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center"
      role="img"
      aria-label={ariaLabel}
    >
      {/* Main Jar SVG - Much Bigger and Centered */}
      <motion.div
        className="relative"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        style={{
          width: '85%',
          height: '85%',
          minWidth: '400px',
          minHeight: '400px'
        }}
      >
        <svg
          viewBox="0 0 400 500"
          className="w-full h-full drop-shadow-2xl"
          style={{ filter: 'drop-shadow(0 25px 50px rgba(0,0,0,0.15))' }}
        >
          {/* Jar Body */}
          <defs>
            <linearGradient id="jarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={jarColors.glass} stopOpacity="0.9" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.7" />
              <stop offset="100%" stopColor={jarColors.glass} stopOpacity="0.9" />
            </linearGradient>
            
            <linearGradient id="fillGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={jarColors.fill} stopOpacity="0.8" />
              <stop offset="100%" stopColor={jarColors.fill} stopOpacity="0.9" />
            </linearGradient>
          </defs>

          {/* Fill Level */}
          <motion.path
            d={`M80 ${420 - (fillLevel * 300)} 
                L320 ${420 - (fillLevel * 300)}
                Q320 420 290 420
                L110 420
                Q80 420 80 ${420 - (fillLevel * 300)}`}
            fill="url(#fillGradient)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: 0.5 }}
          />

          {/* Main Jar Body */}
          <motion.path
            d="M80 150 
               L80 390 
               Q80 420 110 420 
               L290 420 
               Q320 420 320 390 
               L320 150 
               Z"
            fill="url(#jarGradient)"
            stroke={jarColors.glassBorder}
            strokeWidth="3"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, delay: 0.2 }}
          />
          
          {/* Jar Neck */}
          <motion.path
            d="M120 150 L120 120 Q120 100 140 100 L260 100 Q280 100 280 120 L280 150"
            fill="url(#jarGradient)"
            stroke={jarColors.glassBorder}
            strokeWidth="3"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: 0.4 }}
          />

          {/* Jar Lid */}
          <motion.ellipse
            cx="200"
            cy="100"
            rx="85"
            ry="15"
            fill={jarColors.lid}
            stroke={jarColors.lidBorder}
            strokeWidth="2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          />

          {/* Lid Knob */}
          <motion.circle
            cx="200"
            cy="95"
            r="12"
            fill={jarColors.lid}
            stroke={jarColors.lidBorder}
            strokeWidth="2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, delay: 1.0 }}
          />

          {/* Glass Highlight */}
          <motion.path
            d="M100 170 Q110 160 120 170 L120 350 Q110 340 100 350 Z"
            fill="rgba(255,255,255,0.4)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.0, delay: 1.2 }}
          />
        </svg>

        {/* Floating Notes - Orbiting around jar */}
        <AnimatePresence>
          {floatingNotes.map((note) => (
            <motion.div
              key={note.id}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 ${
                interactive ? 'cursor-pointer hover:scale-110' : ''
              } transition-transform`}
              style={{
                left: `${(note.x / (containerRef.current?.offsetWidth || 1)) * 100}%`,
                top: `${(note.y / (containerRef.current?.offsetHeight || 1)) * 100}%`,
                zIndex: 10,
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ 
                opacity: prefersReducedMotion ? 0.8 : [0.6, 1, 0.6],
                scale: prefersReducedMotion ? 1 : [0.9, 1.1, 0.9]
              }}
              transition={{ 
                duration: prefersReducedMotion ? 0.5 : 3,
                repeat: prefersReducedMotion ? 0 : Infinity,
                ease: "easeInOut"
              }}
              exit={{ opacity: 0, scale: 0 }}
              onClick={(e) => handleNoteClick(note, e)}
              onKeyDown={(e) => handleNoteKeyDown(note, e)}
              tabIndex={interactive ? 0 : -1}
              role={interactive ? "button" : undefined}
              aria-label={interactive ? `Note: ${note.text}` : undefined}
            >
              <div
                className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 text-sm font-medium shadow-lg border-2 border-white/50 max-w-[120px] text-center"
                style={{
                  backgroundColor: note.color || '#fbbf24',
                  color: '#1f2937',
                }}
              >
                <div className="truncate">
                  {note.text && note.text.length > 15 
                    ? `${note.text.substring(0, 15)}...` 
                    : note.text || 'Gratitude'}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Rotation Button - Only if prop is true */}
        {showRotationButton && (
          <motion.div 
            className="absolute top-4 right-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.5 }}
          >
            <button
              className="rotation-btn bg-white/80 hover:bg-white text-gray-700 px-3 py-2 rounded-lg text-sm font-medium shadow-lg border border-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
              aria-label="Rotate jar theme"
            >
              🔄 Rotate
            </button>
          </motion.div>
        )}
      </motion.div>

      {/* Gentle ambient animation for static mode */}
      {prefersReducedMotion && (
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="w-full h-full"
            animate={{ 
              background: [
                'radial-gradient(circle at 50% 50%, rgba(251,191,36,0.1) 0%, transparent 70%)',
                'radial-gradient(circle at 60% 40%, rgba(245,158,11,0.1) 0%, transparent 70%)',
                'radial-gradient(circle at 40% 60%, rgba(251,191,36,0.1) 0%, transparent 70%)',
              ]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      )}
    </div>
  );
};

Jar2D.displayName = 'Jar2D';

export default Jar2D;
