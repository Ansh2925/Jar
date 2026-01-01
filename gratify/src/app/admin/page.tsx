'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FloatingNotes from '../../components/three/FloatingNotes';
import { canvasTextTexture } from '../../lib/three-utils';
import * as THREE from 'three';

// Mock auth hook - replace with your auth system
const useAuth = () => {
  const [user, setUser] = useState<{ id: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setUser({ id: '1', role: 'admin' });
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return { user, loading };
};

// Types for ad management
interface AdCreative {
  id: string;
  title: string;
  shortText: string;
  imageUrl?: string;
  isTextOnly: boolean;
  backgroundColor: string;
  textColor: string;
  impressionsPerDay: number;
  perUserCap: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AdAnalytics {
  adId: string;
  impressions: number;
  clicks: number;
  ctr: number;
  lastUpdated: string;
}

const AdminPage: React.FC = () => {
  const { user, loading } = useAuth();
  
  // State management
  const [ads, setAds] = useState<AdCreative[]>([
    {
      id: '1',
      title: 'Premium Upgrade',
      shortText: 'Unlock unlimited jars!',
      isTextOnly: true,
      backgroundColor: '#4F46E5',
      textColor: '#FFFFFF',
      impressionsPerDay: 1000,
      perUserCap: 3,
      isActive: true,
      createdAt: '2024-01-15',
      updatedAt: '2024-01-15'
    },
    {
      id: '2',
      title: 'New Features',
      shortText: 'Try our new themes',
      isTextOnly: true,
      backgroundColor: '#059669',
      textColor: '#FFFFFF',
      impressionsPerDay: 800,
      perUserCap: 2,
      isActive: true,
      createdAt: '2024-01-20',
      updatedAt: '2024-01-20'
    }
  ]);

  const [analytics, setAnalytics] = useState<AdAnalytics[]>([
    { adId: '1', impressions: 12456, clicks: 187, ctr: 1.5, lastUpdated: '2024-08-17' },
    { adId: '2', impressions: 8934, clicks: 134, ctr: 1.8, lastUpdated: '2024-08-17' }
  ]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAd, setEditingAd] = useState<AdCreative | null>(null);
  const [previewAd, setPreviewAd] = useState<AdCreative | null>(null);
  const [focusTrapCleanup, setFocusTrapCleanup] = useState<(() => void) | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    shortText: '',
    imageUrl: '',
    isTextOnly: true,
    backgroundColor: '#4F46E5',
    textColor: '#FFFFFF',
    impressionsPerDay: 1000,
    perUserCap: 3
  });

  // Auth check
  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      window.location.href = '/login';
    }
  }, [user, loading]);

  // Focus trap for modals
  const setupFocusTrap = useCallback((modalElement: HTMLElement) => {
    const focusableElements = modalElement.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowCreateModal(false);
        setEditingAd(null);
      }
      
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    firstElement?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Handle modal ref and focus trap
  const handleModalRef = useCallback((el: HTMLDivElement | null) => {
    if (focusTrapCleanup) {
      focusTrapCleanup();
      setFocusTrapCleanup(null);
    }

    if (el) {
      const cleanup = setupFocusTrap(el);
      setFocusTrapCleanup(() => cleanup);
    }
  }, [setupFocusTrap, focusTrapCleanup]);

  // Cleanup focus trap when modal closes
  useEffect(() => {
    if (!showCreateModal && focusTrapCleanup) {
      focusTrapCleanup();
      setFocusTrapCleanup(null);
    }
  }, [showCreateModal, focusTrapCleanup]);

  // Handlers
  const handleCreateAd = useCallback(() => {
    setFormData({
      title: '',
      shortText: '',
      imageUrl: '',
      isTextOnly: true,
      backgroundColor: '#4F46E5',
      textColor: '#FFFFFF',
      impressionsPerDay: 1000,
      perUserCap: 3
    });
    setEditingAd(null);
    setShowCreateModal(true);
  }, []);

  const handleEditAd = useCallback((ad: AdCreative) => {
    setFormData({
      title: ad.title,
      shortText: ad.shortText,
      imageUrl: ad.imageUrl || '',
      isTextOnly: ad.isTextOnly,
      backgroundColor: ad.backgroundColor,
      textColor: ad.textColor,
      impressionsPerDay: ad.impressionsPerDay,
      perUserCap: ad.perUserCap
    });
    setEditingAd(ad);
    setShowCreateModal(true);
  }, []);

  const handleSaveAd = useCallback(() => {
    const adData: AdCreative = {
      id: editingAd?.id || crypto.randomUUID(),
      ...formData,
      isActive: editingAd?.isActive ?? true,
      createdAt: editingAd?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (editingAd) {
      setAds(prev => prev.map(ad => ad.id === editingAd.id ? adData : ad));
    } else {
      setAds(prev => [...prev, adData]);
      setAnalytics(prev => [...prev, {
        adId: adData.id,
        impressions: 0,
        clicks: 0,
        ctr: 0,
        lastUpdated: new Date().toISOString().split('T')[0]
      }]);
    }

    setShowCreateModal(false);
    setEditingAd(null);
  }, [formData, editingAd]);

  const handleDeleteAd = useCallback((adId: string) => {
    if (confirm('Are you sure you want to delete this ad?')) {
      setAds(prev => prev.filter(ad => ad.id !== adId));
      setAnalytics(prev => prev.filter(a => a.adId !== adId));
    }
  }, []);

  const handleToggleActive = useCallback((adId: string) => {
    setAds(prev => prev.map(ad => 
      ad.id === adId ? { ...ad, isActive: !ad.isActive } : ad
    ));
  }, []);

  const handlePreview = useCallback((ad: AdCreative) => {
    setPreviewAd(ad);
  }, []);

  // Generate canvas texture for preview
  const generateAdTexture = useCallback((ad: AdCreative): THREE.CanvasTexture => {
    return canvasTextTexture(ad.shortText, {
      fontSize: 24,
      fontWeight: 'bold',
      textColor: ad.textColor,
      backgroundColor: ad.backgroundColor,
      borderColor: ad.textColor,
      borderWidth: 2,
      padding: 20
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 mx-auto mb-4 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Micro Ad Manager</h1>
              <p className="text-gray-600 mt-2">Create and manage ad creatives for FloatingNotes</p>
            </div>
            <button
              onClick={handleCreateAd}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Ad
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Ad Management Table */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Ad Creatives</h2>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Creative
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Schedule
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Performance
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {ads.map((ad) => {
                      const adAnalytics = analytics.find(a => a.adId === ad.id);
                      return (
                        <tr key={ad.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div 
                                className="w-10 h-10 rounded border-2 flex-shrink-0"
                                style={{ 
                                  backgroundColor: ad.backgroundColor,
                                  borderColor: ad.textColor
                                }}
                              />
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{ad.title}</div>
                                <div className="text-sm text-gray-500">{ad.shortText}</div>
                                <div className="text-xs text-gray-400">
                                  {ad.isTextOnly ? 'Text Only' : 'Image + Text'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div>{ad.impressionsPerDay}/day</div>
                            <div className="text-xs text-gray-500">{ad.perUserCap} per user</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {adAnalytics && (
                              <div>
                                <div>{adAnalytics.impressions.toLocaleString()} views</div>
                                <div>{adAnalytics.clicks} clicks</div>
                                <div className="text-xs text-gray-500">{adAnalytics.ctr}% CTR</div>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => handleToggleActive(ad.id)}
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                ad.isActive
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {ad.isActive ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handlePreview(ad)}
                                className="text-blue-600 hover:text-blue-900"
                                title="Preview"
                              >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleEditAd(ad)}
                                className="text-indigo-600 hover:text-indigo-900"
                                title="Edit"
                              >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDeleteAd(ad.id)}
                                className="text-red-600 hover:text-red-900"
                                title="Delete"
                              >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {ads.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No ad creatives yet. Create your first ad to get started.</p>
                </div>
              )}
            </div>

            {/* Analytics Summary */}
            <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Analytics</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 text-sm font-medium text-gray-600">Ad Creative</th>
                      <th className="text-left py-3 text-sm font-medium text-gray-600">Impressions</th>
                      <th className="text-left py-3 text-sm font-medium text-gray-600">Clicks</th>
                      <th className="text-left py-3 text-sm font-medium text-gray-600">CTR</th>
                      <th className="text-left py-3 text-sm font-medium text-gray-600">Last Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.map((stat) => {
                      const ad = ads.find(a => a.id === stat.adId);
                      return (
                        <tr key={stat.adId} className="border-b border-gray-100">
                          <td className="py-3 text-sm font-medium text-gray-900">
                            {ad?.title || 'Unknown Ad'}
                          </td>
                          <td className="py-3 text-sm text-gray-600">{stat.impressions.toLocaleString()}</td>
                          <td className="py-3 text-sm text-gray-600">{stat.clicks}</td>
                          <td className="py-3 text-sm text-gray-600">{stat.ctr}%</td>
                          <td className="py-3 text-sm text-gray-600">{stat.lastUpdated}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Preview Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden sticky top-8">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Ad Preview</h3>
                <p className="text-sm text-gray-600 mt-1">
                  See how ads appear in FloatingNotes
                </p>
              </div>
              
              <div className="p-6">
                {previewAd ? (
                  <div className="space-y-4">
                    {/* 3D Preview Container */}
                    <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg relative overflow-hidden">
                      <div className="absolute inset-4 border-2 border-dashed border-blue-300 rounded flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-blue-600 mb-2">FloatingNotes Preview</div>
                          <div 
                            className="mx-auto w-24 h-16 rounded border-2 flex items-center justify-center text-xs font-medium"
                            style={{
                              backgroundColor: previewAd.backgroundColor,
                              color: previewAd.textColor,
                              borderColor: previewAd.textColor
                            }}
                          >
                            {previewAd.shortText}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Ad Details */}
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm font-medium text-gray-700">Title</div>
                        <div className="text-sm text-gray-900">{previewAd.title}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-700">Text</div>
                        <div className="text-sm text-gray-900">{previewAd.shortText}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-700">Schedule</div>
                        <div className="text-sm text-gray-900">
                          {previewAd.impressionsPerDay}/day, {previewAd.perUserCap} per user
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-700">Colors</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div 
                            className="w-6 h-6 rounded border"
                            style={{ backgroundColor: previewAd.backgroundColor }}
                          />
                          <span className="text-xs text-gray-600">Background</span>
                          <div 
                            className="w-6 h-6 rounded border"
                            style={{ backgroundColor: previewAd.textColor }}
                          />
                          <span className="text-xs text-gray-600">Text</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </div>
                    <p className="text-gray-500">Select an ad to preview</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Create/Edit Modal */}
        <AnimatePresence>
          {showCreateModal && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50"
                onClick={() => setShowCreateModal(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed inset-0 flex items-center justify-center z-50 p-4"
              >
                <div 
                  className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
                  ref={handleModalRef}
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    {editingAd ? 'Edit Ad Creative' : 'Create Ad Creative'}
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ad campaign title"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Short Text (appears on ad)
                      </label>
                      <textarea
                        value={formData.shortText}
                        onChange={(e) => setFormData(prev => ({ ...prev, shortText: e.target.value }))}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Brief message for the ad"
                        rows={3}
                      />
                    </div>

                    <div>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.isTextOnly}
                          onChange={(e) => setFormData(prev => ({ ...prev, isTextOnly: e.target.checked }))}
                          className="mr-2"
                        />
                        <span className="text-sm font-medium text-gray-700">Text-only ad</span>
                      </label>
                    </div>

                    {!formData.isTextOnly && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Image URL
                        </label>
                        <input
                          type="url"
                          value={formData.imageUrl}
                          onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Background Color
                        </label>
                        <input
                          type="color"
                          value={formData.backgroundColor}
                          onChange={(e) => setFormData(prev => ({ ...prev, backgroundColor: e.target.value }))}
                          className="w-full h-10 border border-gray-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Text Color
                        </label>
                        <input
                          type="color"
                          value={formData.textColor}
                          onChange={(e) => setFormData(prev => ({ ...prev, textColor: e.target.value }))}
                          className="w-full h-10 border border-gray-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Impressions per day
                      </label>
                      <input
                        type="number"
                        value={formData.impressionsPerDay}
                        onChange={(e) => setFormData(prev => ({ ...prev, impressionsPerDay: parseInt(e.target.value) || 0 }))}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        min="1"
                        max="10000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Per-user cap (default: 3)
                      </label>
                      <input
                        type="number"
                        value={formData.perUserCap}
                        onChange={(e) => setFormData(prev => ({ ...prev, perUserCap: parseInt(e.target.value) || 0 }))}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        min="1"
                        max="10"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end mt-8">
                    <button
                      onClick={() => setShowCreateModal(false)}
                      className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveAd}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      {editingAd ? 'Update' : 'Create'} Ad
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminPage;
