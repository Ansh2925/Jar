'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import SmartJar from '../../components/jar/SmartJar';
import NoteComposer from '../../components/forms/NoteComposer';
import useAppStore from '../../store/useAppStore';
import { FEATURE_FLAGS } from '../../config/features';

// Mock auth check - replace with your auth system
const useAuth = () => {
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate auth check
    const timer = setTimeout(() => {
      // Mock user - replace with real auth
      setUser({
        id: '1',
        name: 'Demo User',
        email: 'demo@example.com'
      });
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return { user, loading };
};

// Skeleton components
const JarCardSkeleton: React.FC = () => (
  <div className="p-4 bg-white rounded-lg border border-gray-200 animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
    <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
    <div className="h-2 bg-gray-200 rounded w-full"></div>
  </div>
);

const AnalyticsSkeleton: React.FC = () => (
  <div className="p-4 bg-white rounded-lg border border-gray-200 animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
    <div className="space-y-2">
      <div className="h-3 bg-gray-200 rounded w-full"></div>
      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
    </div>
  </div>
);

// Confirmation Modal Component
interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDestructive?: boolean;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  isDestructive = false
}) => {
  // Focus trap
  useEffect(() => {
    if (!isOpen) return;

    const focusableElements = document.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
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
  }, [isOpen, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-600 mb-6">{message}</p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={onCancel}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  {cancelText}
                </button>
                <button
                  onClick={onConfirm}
                  className={`px-4 py-2 text-white rounded-lg transition-colors ${
                    isDestructive
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const DashboardPage: React.FC = () => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    jars,
    notes,
    activeJarId,
    showNoteComposer,
    setShowNoteComposer,
    addJar,
    setActiveJar,
    updateJar,
    deleteJar,
  } = useAppStore();

  // UI State
  const [isClient, setIsClient] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [jarsLoading, setJarsLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'delete' | 'create';
    jarId?: string;
  }>({ isOpen: false, type: 'delete' });
  const [renameModal, setRenameModal] = useState<{
    isOpen: boolean;
    jarId: string;
    currentName: string;
  }>({ isOpen: false, jarId: '', currentName: '' });
  const [newJarName, setNewJarName] = useState('');

  // Ensure client-side rendering for 3D components
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Auth redirect
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  // Mock async jar fetching
  useEffect(() => {
    if (!user) return;

    const fetchJars = async () => {
      setJarsLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create default jar if none exist
      if (jars.length === 0) {
        addJar({
          name: 'My Gratitude Jar',
          theme: 'default',
          fillLevel: 0,
          notesCount: 0,
        });
      }
      
      setJarsLoading(false);
    };

    fetchJars();
  }, [user, jars.length, addJar]);

  // Screen size handling
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarCollapsed(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const activeJar = jars.find((jar) => jar.id === activeJarId);
  const activeJarNotes = notes.filter((note) => note.jarId === activeJarId);

  // Handlers
  const handleCreateJar = useCallback(() => {
    setConfirmModal({ isOpen: true, type: 'create' });
  }, []);

  const handleDeleteJar = useCallback((jarId: string) => {
    setConfirmModal({ isOpen: true, type: 'delete', jarId });
  }, []);

  const handleRenameJar = useCallback((jarId: string, currentName: string) => {
    setRenameModal({ isOpen: true, jarId, currentName });
    setNewJarName(currentName);
  }, []);

  const confirmCreate = useCallback(() => {
    addJar({
      name: newJarName || 'New Jar',
      theme: 'default',
      fillLevel: 0,
      notesCount: 0,
    });
    setConfirmModal({ isOpen: false, type: 'delete' });
    setNewJarName('');
  }, [addJar, newJarName]);

  const confirmDelete = useCallback(() => {
    if (confirmModal.jarId) {
      deleteJar(confirmModal.jarId);
    }
    setConfirmModal({ isOpen: false, type: 'delete' });
  }, [confirmModal.jarId, deleteJar]);

  const confirmRename = useCallback(() => {
    if (renameModal.jarId && newJarName.trim()) {
      updateJar(renameModal.jarId, { name: newJarName.trim() });
    }
    setRenameModal({ isOpen: false, jarId: '', currentName: '' });
    setNewJarName('');
  }, [renameModal.jarId, newJarName, updateJar]);

  if (authLoading || !isClient) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 mx-auto mb-4 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect
  }

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      {/* Sidebar - Desktop */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 0 : 320 }}
        className="hidden md:block bg-white shadow-lg overflow-hidden"
      >
        <div className="h-full flex flex-col">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Your Jars</h2>
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Jar List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {jarsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <JarCardSkeleton key={i} />
              ))
            ) : (
              jars.map((jar) => (
                <motion.div
                  key={jar.id}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    jar.id === activeJarId
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                  onClick={() => setActiveJar(jar.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900 truncate">{jar.name}</h3>
                    <div className="flex gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRenameJar(jar.id, jar.name);
                        }}
                        className="p-1 rounded hover:bg-gray-200 transition-colors"
                      >
                        <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteJar(jar.id);
                        }}
                        className="p-1 rounded hover:bg-red-100 transition-colors"
                      >
                        <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 mb-2">
                    {notes.filter(note => note.jarId === jar.id).length} notes
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${jar.fillLevel * 100}%` }}
                    />
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Sidebar Actions */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleCreateJar}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Jar
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Center - Jar Canvas */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1 p-4 md:p-6">
              <div className="h-full bg-white rounded-xl shadow-lg flex items-center justify-center overflow-hidden">
                {activeJar && !jarsLoading ? (
                  <SmartJar 
                    theme="jar_theme_01"
                    enableInteraction={true}
                    showDebugInfo={FEATURE_FLAGS.ENABLE_DEBUG_MODE}
                    className="w-full h-full"
                    ariaLabel={`Interactive jar: ${activeJar.name}`}
                  />
                ) : (
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                    <p className="text-gray-500">Loading jar...</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel - Analytics & Actions */}
          <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto hidden lg:block">
            <div className="p-6 space-y-6">
              {/* Quick Actions */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <button
                  onClick={() => setShowNoteComposer(true)}
                  disabled={!activeJar}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 px-4 rounded-lg font-medium hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ✨ Add Gratitude Note
                </button>
              </div>

              {/* Analytics Panel */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Analytics</h3>
                {jarsLoading ? (
                  <AnalyticsSkeleton />
                ) : activeJar ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-gray-900">{activeJarNotes.length}</div>
                      <div className="text-sm text-gray-600">Total Notes</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-900">{Math.round(activeJar.fillLevel * 100)}%</div>
                      <div className="text-sm text-blue-600">Jar Filled</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-900">
                        {activeJarNotes.filter(note => new Date(note.timestamp) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
                      </div>
                      <div className="text-sm text-green-600">This Week</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    Select a jar to view analytics
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <AnimatePresence>
        {sidebarCollapsed && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4"
          >
            <div className="flex gap-3 overflow-x-auto">
              {jars.map((jar) => (
                <button
                  key={jar.id}
                  onClick={() => setActiveJar(jar.id)}
                  className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    jar.id === activeJarId
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {jar.name}
                </button>
              ))}
              <button
                onClick={handleCreateJar}
                className="flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                + New
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <ConfirmModal
        isOpen={confirmModal.isOpen && confirmModal.type === 'delete'}
        title="Delete Jar"
        message="Are you sure you want to delete this jar? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmModal({ isOpen: false, type: 'delete' })}
        isDestructive
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen && confirmModal.type === 'create'}
        title="Create New Jar"
        message="What would you like to name your new gratitude jar?"
        confirmText="Create"
        cancelText="Cancel"
        onConfirm={confirmCreate}
        onCancel={() => setConfirmModal({ isOpen: false, type: 'delete' })}
      />

      {/* Rename Modal */}
      <AnimatePresence>
        {renameModal.isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setRenameModal({ isOpen: false, jarId: '', currentName: '' })}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
            >
              <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Rename Jar</h3>
                <input
                  type="text"
                  value={newJarName}
                  onChange={(e) => setNewJarName(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Jar name"
                  autoFocus
                />
                <div className="flex gap-3 justify-end mt-6">
                  <button
                    onClick={() => setRenameModal({ isOpen: false, jarId: '', currentName: '' })}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmRename}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Rename
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Note Composer Modal */}
      {showNoteComposer && activeJar && (
        <NoteComposer jarId={activeJar.id} />
      )}
    </div>
  );
};

export default DashboardPage;
