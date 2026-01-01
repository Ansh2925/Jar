import { useEffect, useState } from 'react';
import useAppStore from '../store/useAppStore';

export interface AccessibilityState {
  reducedMotion: boolean;
  highContrast: boolean;
  focusVisible: boolean;
  screenReader: boolean;
  keyboardNavigation: boolean;
}

export const useAccessibility = () => {
  const { settings } = useAppStore();
  const [systemPreferences, setSystemPreferences] = useState({
    prefersReducedMotion: false,
    prefersHighContrast: false,
    prefersReducedTransparency: false,
  });

  // Detect system accessibility preferences
  useEffect(() => {
    const checkPreferences = () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const prefersHighContrast = window.matchMedia('(prefers-contrast: high)').matches;
      const prefersReducedTransparency = window.matchMedia('(prefers-reduced-transparency: reduce)').matches;

      setSystemPreferences({
        prefersReducedMotion,
        prefersHighContrast,
        prefersReducedTransparency,
      });
    };

    checkPreferences();

    // Listen for changes
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const contrastQuery = window.matchMedia('(prefers-contrast: high)');
    const transparencyQuery = window.matchMedia('(prefers-reduced-transparency: reduce)');

    const handleChange = () => checkPreferences();

    motionQuery.addEventListener('change', handleChange);
    contrastQuery.addEventListener('change', handleChange);
    transparencyQuery.addEventListener('change', handleChange);

    return () => {
      motionQuery.removeEventListener('change', handleChange);
      contrastQuery.removeEventListener('change', handleChange);
      transparencyQuery.removeEventListener('change', handleChange);
    };
  }, []);

  // Combine user settings with system preferences
  const accessibilityState: AccessibilityState = {
    reducedMotion: settings.reducedMotion || systemPreferences.prefersReducedMotion,
    highContrast: settings.highContrast || systemPreferences.prefersHighContrast,
    focusVisible: settings.focusIndicators,
    screenReader: settings.screenReaderOptimized,
    keyboardNavigation: settings.keyboardNavigationEnabled,
  };

  // Apply accessibility classes to document
  useEffect(() => {
    const root = document.documentElement;
    
    // Reduced motion
    if (accessibilityState.reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    // High contrast
    if (accessibilityState.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Focus indicators
    if (accessibilityState.focusVisible) {
      root.classList.add('focus-visible');
    } else {
      root.classList.remove('focus-visible');
    }

    // Screen reader optimization
    if (accessibilityState.screenReader) {
      root.classList.add('screen-reader-optimized');
    } else {
      root.classList.remove('screen-reader-optimized');
    }

    // Keyboard navigation
    if (accessibilityState.keyboardNavigation) {
      root.classList.add('keyboard-nav');
    } else {
      root.classList.remove('keyboard-nav');
    }
  }, [accessibilityState]);

  return accessibilityState;
};

// Hook for focus management
export const useFocusManagement = () => {
  const [isKeyboardUser, setIsKeyboardUser] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        setIsKeyboardUser(true);
      }
    };

    const handleMouseDown = () => {
      setIsKeyboardUser(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  return { isKeyboardUser };
};

// Hook for announcements to screen readers
export const useScreenReaderAnnouncements = () => {
  const [announcement, setAnnouncement] = useState<string>('');

  const announce = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    setAnnouncement(message);
    
    // Clear announcement after a delay to ensure it's read
    setTimeout(() => setAnnouncement(''), 1000);

    // Also create a temporary live region for immediate announcements
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', priority);
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.textContent = message;
    
    document.body.appendChild(liveRegion);
    
    setTimeout(() => {
      document.body.removeChild(liveRegion);
    }, 1000);
  };

  return { announcement, announce };
};

// Hook for keyboard shortcuts
export const useKeyboardShortcuts = (shortcuts: Record<string, () => void>) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = `${e.ctrlKey ? 'ctrl+' : ''}${e.shiftKey ? 'shift+' : ''}${e.altKey ? 'alt+' : ''}${e.key.toLowerCase()}`;
      
      if (shortcuts[key]) {
        e.preventDefault();
        shortcuts[key]();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcuts]);
};
