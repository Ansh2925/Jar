'use client';

import React from 'react';
import { motion } from 'framer-motion';
import CTAButtons from './CTAButtons';
import useAppStore from '../../store/useAppStore';

interface HeroCopyProps {
  onSignUpModal: () => void;
  onDemo: () => void;
}

const HeroCopy: React.FC<HeroCopyProps> = ({ onSignUpModal, onDemo }) => {
  const { isAuthenticated } = useAppStore();

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.28,
      },
    },
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  };

  const fadeTransition = {
    duration: 0.6,
    ease: "easeOut" as const,
  };

  const handleStartFilling = () => {
    if (isAuthenticated) {
      window.location.href = '/dashboard';
    } else {
      onSignUpModal();
    }
  };

  return (
    <motion.div 
      className="max-w-2xl space-y-6"
      variants={staggerContainer}
      initial="initial"
      animate="animate"
    >
      {/* Main Heading */}
      <motion.h1
        className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 leading-[0.9] tracking-tight"
        variants={fadeInUp}
        transition={fadeTransition}
      >
        Collect your wins.{' '}
        <motion.span
          className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent"
          variants={fadeInUp}
          transition={fadeTransition}
        >
          Watch your jar glow.
        </motion.span>
      </motion.h1>

      {/* Subheading */}
      <motion.p
        className="text-xl md:text-2xl text-gray-600 leading-relaxed font-light max-w-xl"
        variants={fadeInUp}
        transition={fadeTransition}
      >
        Transform your daily moments of gratitude into a beautiful, glowing collection. 
        Watch your virtual jar fill with memories that matter most.
      </motion.p>

      {/* Feature Highlights */}
      <motion.div
        className="flex flex-wrap gap-4 text-sm text-gray-500"
        variants={fadeInUp}
        transition={fadeTransition}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span>3D Interactive Experience</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full" />
          <span>Daily Gratitude Tracking</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-purple-500 rounded-full" />
          <span>Beautiful Animations</span>
        </div>
      </motion.div>

      {/* CTA Buttons */}
      <CTAButtons onStartFilling={handleStartFilling} onSeeDemo={onDemo} />

      {/* Trust Indicators */}
      <motion.div
        className="pt-8 flex flex-col sm:flex-row items-start sm:items-center gap-4 text-sm text-gray-500"
        variants={fadeInUp}
        transition={fadeTransition}
      >
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-green-500" fill="currentColor">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
          <span>Free to start</span>
        </div>
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-blue-500" fill="currentColor">
            <path d="M12 1L9 9l-8 3 8 3 3 8 3-8 8-3-8-3z"/>
          </svg>
          <span>No ads, ever</span>
        </div>
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-purple-500" fill="currentColor">
            <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
          </svg>
          <span>Privacy focused</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default HeroCopy;
