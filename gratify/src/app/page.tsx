'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Jar2D from '../components/two-d/Jar2D';
import FloatingNotesGlobal from '../components/ui/FloatingNotesGlobal';
import useAppStore from '../store/useAppStore';
import type { Note } from '../components/ui/FloatingNotesGlobal';

export default function HomePage() {
  const [currentTheme, setCurrentTheme] = useState('jar_theme_01');
  const [fillLevel, setFillLevel] = useState(0.65);
  const [showDebug, setShowDebug] = useState(false);
  
  // Get notes from store
  const notes = useAppStore((state) => state.notes);
  
  // Convert store notes to Jar2D format
  const jarNotes = notes.slice(0, 12).map((note, index) => ({
    id: note.id,
    text: note.content,
    color: ['#fbbf24', '#f59e0b', '#d97706', '#92400e'][index % 4],
    angleDeg: (index * 30) % 360,
    radiusPct: 120 + (index % 3) * 15,
    speed: 0.8 + (index % 3) * 0.4
  }));

  // Global floating notes (mix of regular notes and sample ad)
  const globalNotes: Note[] = [
    // If no user notes, use sample gratitude notes
    ...(notes.length > 0 
      ? notes.slice(0, 6).map((note, index) => ({
          id: `global-${note.id}`,
          text: note.content,
          color: ['#fbbf24', '#f59e0b', '#d97706', '#92400e', '#16a34a', '#2563eb'][index % 6],
          isAd: false
        }))
      : [
          { id: 'sample-1', text: 'Morning coffee ☕', color: '#fbbf24', isAd: false },
          { id: 'sample-2', text: 'Sunny weather 🌞', color: '#f59e0b', isAd: false },
          { id: 'sample-3', text: 'Friend\'s smile 😊', color: '#d97706', isAd: false },
          { id: 'sample-4', text: 'Peaceful walk 🌿', color: '#16a34a', isAd: false },
          { id: 'sample-5', text: 'Good book 📚', color: '#2563eb', isAd: false },
          { id: 'sample-6', text: 'Family time 👨‍👩‍👧‍👦', color: '#92400e', isAd: false },
        ]
    ),
    // Sample ad notes (in production, filter based on user preferences)
    {
      id: 'ad-sample-1',
      text: '✨ Premium Gratitude Features',
      isAd: true,
      adId: 'premium-upgrade-001',
      width: 220,
      height: 140
    },
    {
      id: 'ad-sample-2', 
      text: '🎨 Customize Your Jar',
      isAd: true,
      adId: 'customization-promo-002',
      width: 200,
      height: 130
    },
    {
      id: 'ad-sample-3',
      text: '📊 Advanced Analytics',
      isAd: true,
      adId: 'analytics-feature-003',
      width: 210,
      height: 135
    },
    {
      id: 'ad-sample-4',
      text: '🌟 Mindfulness Plus',
      isAd: true,
      adId: 'mindfulness-app-004',
      width: 230,
      height: 145
    },
    {
      id: 'ad-sample-5',
      text: '💝 Share Your Journey',
      isAd: true,
      adId: 'social-sharing-005',
      width: 215,
      height: 125
    }
  ];

  const handleThemeToggle = () => {
    setCurrentTheme(prev => prev === 'jar_theme_01' ? 'jar_theme_02' : 'jar_theme_01');
  };

  const handleNoteClick = (note: any) => {
    console.log('Jar note clicked:', note);
  };

  const handleGlobalNoteClick = (note: Note) => {
    if (note.isAd) {
      console.log('Ad note clicked:', note.adId);
      // Implement ad tracking logic here
      // Example: analytics.track('ad_clicked', { adId: note.adId });
    } else {
      console.log('Global note clicked:', note.text);
    }
  };

  // Debug: Log global notes
  useEffect(() => {
    console.log('Global notes array:', globalNotes);
    console.log('Ad notes count:', globalNotes.filter(n => n.isAd).length);
    console.log('Regular notes count:', globalNotes.filter(n => !n.isAd).length);
  }, []);

  // Toggle debug on key press
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'd' && e.ctrlKey) {
        e.preventDefault();
        setShowDebug(!showDebug);
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [showDebug]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      {/* Global Floating Notes Layer */}
      <FloatingNotesGlobal
        notes={globalNotes}
        maxNotes={11}
        onNoteClick={handleGlobalNoteClick}
        enableInteraction={true}
      />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col lg:flex-row">
        
        {/* Left Hero Content */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12 order-1 lg:order-1">
          <motion.div 
            className="max-w-xl text-center lg:text-left"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.h1 
              className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Gratify
            </motion.h1>
            
            <motion.p 
              className="text-xl lg:text-2xl text-gray-700 mb-8 leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Collect your moments of gratitude in a beautiful digital jar. 
              Watch your appreciation grow and bloom.
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <button className="bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 px-8 rounded-full text-lg transition-colors">
                Start Your Jar
              </button>
              <button className="border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white font-semibold py-3 px-8 rounded-full text-lg transition-all">
                Learn More
              </button>
            </motion.div>

            {/* Theme Toggle Button */}
            <motion.div 
              className="mt-8 flex justify-center lg:justify-start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <button
                onClick={handleThemeToggle}
                className="rotation-btn bg-white/80 hover:bg-white text-gray-700 px-4 py-2 rounded-lg text-sm font-medium shadow-lg border border-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                aria-label="Switch jar theme"
              >
                🎨 Switch Theme ({currentTheme === 'jar_theme_01' ? 'Classic' : 'Modern'})
              </button>
            </motion.div>
          </motion.div>
        </div>

        {/* Right Jar Section */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12 order-2 lg:order-2 relative">
          <motion.div 
            className="w-full max-w-2xl aspect-square relative"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            <Jar2D
              fillLevel={fillLevel}
              notes={jarNotes}
              onNoteClick={handleNoteClick}
              interactive={true}
              showRotationButton={false}
              ariaLabel="Interactive gratitude jar with floating notes"
            />
          </motion.div>
        </div>

      </section>

      {/* Debug Panel */}
      {showDebug && (
        <div className="fixed bottom-4 right-4 bg-black/90 text-green-400 p-4 rounded-lg font-mono text-sm z-50 min-w-[200px]">
          <div className="mb-2 font-bold text-white">DEBUG CONSOLE</div>
          <div>Mode: 2D_SVG</div>
          <div>Theme: {currentTheme}</div>
          <div>Notes: {notes.length}</div>
          <div>Fill: {Math.round(fillLevel * 100)}%</div>
          <div className="mt-2 text-gray-400 text-xs">Ctrl+D to toggle</div>
        </div>
      )}

      {/* Features Section */}
      <section className="py-20 px-6 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <motion.h2 
            className="text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            Why Choose Gratify?
          </motion.h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "🫙",
                title: "Beautiful Visualization",
                description: "Watch your gratitude notes float and collect in a stunning digital jar."
              },
              {
                icon: "📱",
                title: "Always Accessible",
                description: "Add moments of appreciation anywhere, anytime, on any device."
              },
              {
                icon: "🌱",
                title: "Track Your Growth",
                description: "See your journey of gratitude unfold with beautiful analytics and insights."
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="text-center p-6 rounded-2xl bg-white/50 backdrop-blur-sm border border-white/20"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
