import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Types
export interface User {
  id?: string;
  name?: string;
  email?: string;
}

export interface Jar {
  id: string;
  name: string;
  theme: string;
  fillLevel: number;
  notesCount: number;
}

export interface Note {
  id: string;
  content: string;
  jarId: string;
  timestamp: number;
  type?: 'square' | 'star' | 'heart' | 'cloud';
}

export interface Settings {
  reducedMotion: boolean;
  adsOptOut: boolean;
  theme: 'light' | 'dark' | 'auto';
  // Accessibility settings
  highContrast: boolean;
  focusIndicators: boolean;
  screenReaderOptimized: boolean;
  keyboardNavigationEnabled: boolean;
}

interface AppState {
  // Core state
  user: User;
  jars: Jar[];
  settings: Settings;
  adImpressions: Record<string, number>;
  
  // Additional state
  isAuthenticated: boolean;
  notes: Note[];
  activeJarId: string | null;
  showNoteComposer: boolean;
  
  // Actions
  setUser: (user: User) => void;
  setAuthenticated: (authenticated: boolean) => void;
  
  // Jar actions
  addJar: (jar: Omit<Jar, 'id'>) => void;
  updateJar: (jarId: string, updates: Partial<Jar>) => void;
  deleteJar: (jarId: string) => void;
  setActiveJar: (jarId: string | null) => void;
  
  // Note actions
  addNote: (jarId: string, note: Omit<Note, 'id' | 'jarId' | 'timestamp'>) => void;
  deleteNote: (noteId: string) => void;
  
  // UI actions
  setShowNoteComposer: (show: boolean) => void;
  
  // Jar management
  setFillLevel: (jarId: string, level: number) => void;
  
  // Ad management
  incrementAdImpression: (adId: string) => void;
  
  // Settings actions
  toggleAdOptOut: () => void;
  updateSettings: (updates: Partial<Settings>) => void;
}

// Helper to get settings from localStorage
const getStoredSettings = (): Partial<Settings> => {
  if (typeof window === 'undefined') return {};
  
  try {
    const stored = localStorage.getItem('gratify-settings');
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

// Helper to persist settings to localStorage
const persistSettings = (settings: Settings) => {
  if (typeof window === 'undefined') return;
  
  try {
    // Only persist specific settings
    const toStore = {
      reducedMotion: settings.reducedMotion,
      adsOptOut: settings.adsOptOut,
      // Accessibility settings
      highContrast: settings.highContrast,
      focusIndicators: settings.focusIndicators,
      screenReaderOptimized: settings.screenReaderOptimized,
      keyboardNavigationEnabled: settings.keyboardNavigationEnabled,
    };
    localStorage.setItem('gratify-settings', JSON.stringify(toStore));
  } catch {
    // Ignore localStorage errors
  }
};

const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const storedSettings = getStoredSettings();
      
      return {
        // Initial state
        user: {},
        jars: [],
        settings: {
          reducedMotion: storedSettings.reducedMotion ?? false,
          adsOptOut: storedSettings.adsOptOut ?? false,
          theme: 'auto',
          // Accessibility settings with defaults
          highContrast: storedSettings.highContrast ?? false,
          focusIndicators: storedSettings.focusIndicators ?? true,
          screenReaderOptimized: storedSettings.screenReaderOptimized ?? false,
          keyboardNavigationEnabled: storedSettings.keyboardNavigationEnabled ?? true,
        },
        adImpressions: {},
        isAuthenticated: false,
        notes: [],
        activeJarId: null,
        showNoteComposer: false,
        
        // User actions
        setUser: (user) => set({ user }),
        setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
        
        // Jar actions
        addJar: (jarData) => {
          const newJar: Jar = {
            ...jarData,
            id: crypto.randomUUID(),
          };
          set((state) => ({
            jars: [...state.jars, newJar],
          }));
        },
        
        updateJar: (jarId, updates) => {
          set((state) => ({
            jars: state.jars.map((jar) =>
              jar.id === jarId ? { ...jar, ...updates } : jar
            ),
          }));
        },
        
        deleteJar: (jarId) => {
          set((state) => ({
            jars: state.jars.filter((jar) => jar.id !== jarId),
            notes: state.notes.filter((note) => note.jarId !== jarId),
            activeJarId: state.activeJarId === jarId ? null : state.activeJarId,
          }));
        },
        
        setActiveJar: (jarId) => set({ activeJarId: jarId }),
        
        // Note actions
        addNote: (jarId, noteData) => {
          const newNote: Note = {
            ...noteData,
            id: crypto.randomUUID(),
            jarId,
            timestamp: Date.now(),
          };
          
          set((state) => {
            const updatedJars = state.jars.map((jar) => {
              if (jar.id === jarId) {
                const newNotesCount = jar.notesCount + 1;
                const newFillLevel = Math.min(1, newNotesCount / 100); // Assuming 100 notes = full
                return {
                  ...jar,
                  notesCount: newNotesCount,
                  fillLevel: newFillLevel,
                };
              }
              return jar;
            });
            
            return {
              notes: [...state.notes, newNote],
              jars: updatedJars,
            };
          });
        },
        
        deleteNote: (noteId) => {
          set((state) => {
            const note = state.notes.find((n) => n.id === noteId);
            if (!note) return state;
            
            const updatedJars = state.jars.map((jar) => {
              if (jar.id === note.jarId) {
                const newNotesCount = Math.max(0, jar.notesCount - 1);
                const newFillLevel = Math.max(0, newNotesCount / 100);
                return {
                  ...jar,
                  notesCount: newNotesCount,
                  fillLevel: newFillLevel,
                };
              }
              return jar;
            });
            
            return {
              notes: state.notes.filter((n) => n.id !== noteId),
              jars: updatedJars,
            };
          });
        },
        
        // Fill level management
        setFillLevel: (jarId, level) => {
          set((state) => ({
            jars: state.jars.map((jar) =>
              jar.id === jarId
                ? { ...jar, fillLevel: Math.max(0, Math.min(1, level)) }
                : jar
            ),
          }));
        },
        
        // Ad impression tracking
        incrementAdImpression: (adId) => {
          set((state) => ({
            adImpressions: {
              ...state.adImpressions,
              [adId]: (state.adImpressions[adId] || 0) + 1,
            },
          }));
        },
        
        // Settings actions
        toggleAdOptOut: () => {
          set((state) => {
            const newSettings = {
              ...state.settings,
              adsOptOut: !state.settings.adsOptOut,
            };
            persistSettings(newSettings);
            return { settings: newSettings };
          });
        },
        
        updateSettings: (updates) => {
          set((state) => {
            const newSettings = { ...state.settings, ...updates };
            persistSettings(newSettings);
            return { settings: newSettings };
          });
        },
        
        // UI actions
        setShowNoteComposer: (show) => set({ showNoteComposer: show }),
      };
    },
    {
      name: 'gratify-app-storage',
      storage: createJSONStorage(() => localStorage),
      // Only persist core data, settings are handled separately
      partialize: (state) => ({
        user: state.user,
        jars: state.jars,
        notes: state.notes,
        adImpressions: state.adImpressions,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAppStore;
