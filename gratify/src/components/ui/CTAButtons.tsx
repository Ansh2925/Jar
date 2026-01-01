'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface CTAButtonsProps {
  onStartFilling: () => void;
  onSeeDemo: () => void;
}

const CTAButtons: React.FC<CTAButtonsProps> = ({ onStartFilling, onSeeDemo }) => {

  const primaryButtonVariants = {
    initial: { scale: 1 },
    hover: { 
      scale: 1.05,
      boxShadow: '0 10px 25px rgba(59, 130, 246, 0.3)',
    },
    tap: { scale: 0.95 },
  };

  const ghostButtonVariants = {
    initial: { scale: 1 },
    hover: { scale: 1.02 },
    tap: { scale: 0.98 },
  };

  return (
    <motion.div
      className="flex flex-col sm:flex-row gap-4 mt-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.56 }}
    >
      {/* Primary CTA - Start Filling */}
      <motion.button
        onClick={onStartFilling}
        className="relative inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl shadow-lg overflow-hidden group focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        variants={primaryButtonVariants}
        initial="initial"
        whileHover="hover"
        whileTap="tap"
        aria-label="Start your gratitude journey"
      >
        {/* Background animation */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-cyan-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Content */}
        <div className="relative flex items-center gap-3">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="w-5 h-5"
            aria-hidden="true"
          >
            <path d="M6 8v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8" />
            <rect x="5" y="6" width="14" height="2" rx="1" />
            <path d="M7 6V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v2" />
            <circle cx="10" cy="12" r="1" fill="currentColor" opacity="0.7" />
            <rect x="13" y="14" width="2" height="1" rx="0.5" fill="currentColor" opacity="0.7" />
          </svg>
          <span className="text-lg">Start Filling</span>
        </div>

        {/* Shine effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 animate-shimmer" />
        </div>
      </motion.button>

      {/* Ghost CTA - See Demo */}
      <motion.button
        onClick={onSeeDemo}
        className="inline-flex items-center justify-center px-8 py-4 border-2 border-gray-300 text-gray-700 bg-white hover:bg-gray-50 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 hover:border-gray-400"
        variants={ghostButtonVariants}
        initial="initial"
        whileHover="hover"
        whileTap="tap"
        aria-label="Watch a demo of how Gratify works"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="w-5 h-5 mr-3"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <polygon points="10,8 16,12 10,16" fill="currentColor" />
        </svg>
        See Demo
      </motion.button>
    </motion.div>
  );
};

export default CTAButtons;
