/**
 * Feature Flags Configuration
 * 
 * Control which features are enabled in the application.
 * Change these flags to toggle between different implementations.
 */

export const FEATURE_FLAGS = {
  // 3D Jar Implementation Toggle
  // true = Use React Three Fiber 3D jars (current implementation)
  // false = Use lightweight 2D SVG jars
  USE_3D_JARS: false, // Set to false to use 2D implementation
  
  // Other feature flags can be added here
  ENABLE_DEBUG_MODE: process.env.NODE_ENV === 'development',
  ENABLE_ANALYTICS: true,
  ENABLE_MICRO_ADS: true,
  ENABLE_ACCESSIBILITY_FEATURES: true,
} as const;

// Type-safe feature flag access
export type FeatureFlag = keyof typeof FEATURE_FLAGS;

// Helper function to check feature flags
export const isFeatureEnabled = (flag: FeatureFlag): boolean => {
  return FEATURE_FLAGS[flag];
};

// Development helpers
export const logFeatureFlags = () => {
  if (FEATURE_FLAGS.ENABLE_DEBUG_MODE) {
    console.log('🎛️ Feature Flags:', FEATURE_FLAGS);
  }
};
