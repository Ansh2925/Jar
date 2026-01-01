'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

const GalleryPage: React.FC = () => {
  const [filter, setFilter] = useState('all');

  const galleryItems = [
    {
      id: 1,
      type: 'jar',
      theme: 'classic',
      title: 'Classic Glass Jar',
      description: 'A beautiful traditional gratitude jar filled with daily blessings',
      image: '/api/placeholder/400/300',
      notes: 23,
      user: 'Sarah M.',
    },
    {
      id: 2,
      type: 'jar',
      theme: 'metallic',
      title: 'Metallic Wonder',
      description: 'Sleek metallic design perfect for modern aesthetics',
      image: '/api/placeholder/400/300',
      notes: 67,
      user: 'John D.',
    },
    {
      id: 3,
      type: 'note',
      theme: 'heart',
      title: 'Love Note Collection',
      description: 'Heart-shaped notes for gratitude about relationships',
      image: '/api/placeholder/400/300',
      notes: 12,
      user: 'Emma L.',
    },
    {
      id: 4,
      type: 'jar',
      theme: 'ceramic',
      title: 'Ceramic Elegance',
      description: 'Warm ceramic jar that feels like home',
      image: '/api/placeholder/400/300',
      notes: 45,
      user: 'Michael R.',
    },
    {
      id: 5,
      type: 'note',
      theme: 'star',
      title: 'Achievement Stars',
      description: 'Star-shaped notes celebrating personal victories',
      image: '/api/placeholder/400/300',
      notes: 34,
      user: 'Lisa K.',
    },
    {
      id: 6,
      type: 'jar',
      theme: 'glass',
      title: 'Crystal Clear',
      description: 'Transparent glass jar showing the beauty of gratitude',
      image: '/api/placeholder/400/300',
      notes: 89,
      user: 'David W.',
    },
  ];

  const filters = [
    { id: 'all', label: 'All', count: galleryItems.length },
    { id: 'jar', label: 'Jars', count: galleryItems.filter(item => item.type === 'jar').length },
    { id: 'note', label: 'Notes', count: galleryItems.filter(item => item.type === 'note').length },
  ];

  const filteredItems = filter === 'all' 
    ? galleryItems 
    : galleryItems.filter(item => item.type === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Gallery of
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Gratitude
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Explore beautiful gratitude jars and notes created by our community. 
            Get inspired and discover new ways to express your appreciation.
          </p>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          className="flex justify-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <div className="bg-white rounded-2xl p-2 shadow-lg">
            {filters.map((filterOption) => (
              <button
                key={filterOption.id}
                onClick={() => setFilter(filterOption.id)}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  filter === filterOption.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                {filterOption.label} ({filterOption.count})
              </button>
            ))}
          </div>
        </motion.div>

        {/* Gallery Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          layout
        >
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              layout
            >
              {/* Image Placeholder */}
              <div className="aspect-video bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center">
                {item.type === 'jar' ? (
                  <div className="text-center">
                    <div className="w-24 h-32 mx-auto bg-gradient-to-b from-blue-200 to-blue-400 rounded-t-full rounded-b-lg shadow-lg relative mb-2">
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-28 h-4 bg-gradient-to-r from-yellow-600 to-yellow-700 rounded-lg shadow-md" />
                      {/* Sample notes */}
                      <div className="absolute top-6 left-6 w-3 h-3 bg-yellow-300 rounded-sm transform rotate-12 animate-float" />
                      <div className="absolute top-12 right-5 w-2 h-2 bg-pink-300 rounded-full animate-float" style={{ animationDelay: '0.5s' }} />
                      <div className="absolute top-18 left-5 w-3 h-2 bg-green-300 rounded-sm transform -rotate-6 animate-float" style={{ animationDelay: '1s' }} />
                    </div>
                    <p className="text-sm text-gray-600">{item.theme} theme</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="text-6xl mb-4">
                      {item.theme === 'heart' && '❤️'}
                      {item.theme === 'star' && '⭐'}
                      {item.theme === 'cloud' && '☁️'}
                      {item.theme === 'square' && '📝'}
                    </div>
                    <p className="text-sm text-gray-600">{item.theme} notes</p>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    item.type === 'jar' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {item.type === 'jar' ? 'Jar' : 'Notes'}
                  </span>
                  <span className="text-sm text-gray-500">{item.notes} notes</span>
                </div>

                <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 mb-4 line-clamp-2">{item.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {item.user.charAt(0)}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">by {item.user}</span>
                  </div>

                  <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                    View Details
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Stats Section */}
        <motion.div
          className="mt-24 bg-white rounded-2xl shadow-lg p-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
            Community Stats
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">1,247</div>
              <div className="text-gray-600">Total Jars Created</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">52,389</div>
              <div className="text-gray-600">Gratitude Notes</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">8,932</div>
              <div className="text-gray-600">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">365</div>
              <div className="text-gray-600">Days of Gratitude</div>
            </div>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to create your own gratitude jar?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join our community and start your gratitude journey today.
          </p>
          <motion.a
            href="/dashboard"
            className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Start Creating
          </motion.a>
        </motion.div>
      </div>
    </div>
  );
};

export default GalleryPage;
