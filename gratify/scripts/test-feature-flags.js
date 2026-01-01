#!/usr/bin/env node

/**
 * Feature Flag Test Runner
 * 
 * This script helps test the application with different feature flag configurations.
 * Run this to quickly test both 3D and 2D implementations.
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const FEATURES_FILE = path.join(__dirname, '../src/config/features.ts');

const TEST_CONFIGURATIONS = [
  {
    name: '2D SVG Implementation',
    flags: {
      USE_3D_JARS: false,
      ENABLE_DEBUG_MODE: true,
      ENABLE_ANALYTICS: true,
      ENABLE_MICRO_ADS: true,
      ENABLE_ACCESSIBILITY_FEATURES: true,
    }
  },
  {
    name: '3D React Three Fiber Implementation',
    flags: {
      USE_3D_JARS: true,
      ENABLE_DEBUG_MODE: true,
      ENABLE_ANALYTICS: true,
      ENABLE_MICRO_ADS: true,
      ENABLE_ACCESSIBILITY_FEATURES: true,
    }
  }
];

function updateFeatureFlags(config) {
  console.log(`🔧 Updating feature flags for: ${config.name}`);
  
  const flagsContent = `/**
 * Feature Flags Configuration
 * 
 * Control which features are enabled in the application.
 * Change these flags to toggle between different implementations.
 */

export const FEATURE_FLAGS = {
  // 3D Jar Implementation Toggle
  // true = Use React Three Fiber 3D jars (current implementation)
  // false = Use lightweight 2D SVG jars
  USE_3D_JARS: ${config.flags.USE_3D_JARS}, // ${config.flags.USE_3D_JARS ? '3D React Three Fiber' : '2D SVG'}
  
  // Other feature flags can be added here
  ENABLE_DEBUG_MODE: ${config.flags.ENABLE_DEBUG_MODE},
  ENABLE_ANALYTICS: ${config.flags.ENABLE_ANALYTICS},
  ENABLE_MICRO_ADS: ${config.flags.ENABLE_MICRO_ADS},
  ENABLE_ACCESSIBILITY_FEATURES: ${config.flags.ENABLE_ACCESSIBILITY_FEATURES},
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
};`;

  fs.writeFileSync(FEATURES_FILE, flagsContent, 'utf8');
  console.log(`✅ Updated feature flags for ${config.name}`);
}

function runTests() {
  console.log('🧪 Starting Feature Flag Test Runner\n');
  
  TEST_CONFIGURATIONS.forEach((config, index) => {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`TEST ${index + 1}: ${config.name}`);
    console.log(`${'='.repeat(60)}`);
    
    updateFeatureFlags(config);
    
    console.log('\n📝 Test Checklist:');
    console.log('□ Start dev server: npm run dev');
    console.log('□ Test homepage jar rendering');
    console.log('□ Test dashboard jar functionality');
    console.log('□ Test accessibility features (tab navigation, screen reader)');
    console.log('□ Test responsive design (mobile/desktop)');
    console.log('□ Test reduced motion preferences');
    console.log('□ Check browser console for errors');
    console.log('□ Verify feature flag toggle shows correct values');
    
    if (config.flags.USE_3D_JARS) {
      console.log('□ Test 3D-specific features:');
      console.log('  - GLB model loading');
      console.log('  - Three.js canvas interaction');
      console.log('  - WebGL fallback handling');
    } else {
      console.log('□ Test 2D-specific features:');
      console.log('  - SVG rendering and animations');
      console.log('  - Floating notes system');
      console.log('  - Lightweight performance');
    }
    
    console.log(`\nPress Enter to continue to next test configuration...`);
  });
  
  console.log(`\n${'='.repeat(60)}`);
  console.log('🎉 All test configurations generated!');
  console.log(`${'='.repeat(60)}`);
  console.log('\nNext Steps:');
  console.log('1. Run "npm run dev" to start the development server');
  console.log('2. Test each configuration thoroughly');
  console.log('3. Once satisfied, choose your preferred implementation');
  console.log('4. If choosing 2D, run the cleanup script to remove 3D dependencies');
  console.log('\nCleanup command (when ready):');
  console.log('npm run clean:3d-deps');
}

if (require.main === module) {
  runTests();
}

module.exports = {
  updateFeatureFlags,
  TEST_CONFIGURATIONS
};
