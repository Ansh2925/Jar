#!/usr/bin/env node

/**
 * 3D Files Cleanup Script
 * 
 * This script removes 3D-related files and dependencies when switching to 2D implementation permanently.
 * Run this only after thoroughly testing the 2D implementation and deciding to go with it.
 */

const fs = require('fs');
const path = require('path');

// Files and directories to remove when switching to 2D permanently
const FILES_TO_REMOVE = [
  // Three.js components
  'src/components/three',
  
  // 3D-specific hooks
  'src/hooks/useInertiaDrag.ts',
  'src/hooks/usePrefersReducedMotion.ts',
  
  // Three.js utilities
  'src/lib/three-utils.ts',
  
  // GLB assets
  'public/glb',
  
  // 3D-specific debug components (keep general debug components)
  'src/components/debug/GLBDebugInfo.tsx',
];

// Directories to clean up (remove if empty after file removal)
const DIRS_TO_CHECK = [
  'src/components/three',
  'src/hooks',
  'public/glb',
];

function removeFileOrDir(targetPath) {
  const fullPath = path.join(__dirname, '..', targetPath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  Path doesn't exist: ${targetPath}`);
    return;
  }
  
  const stats = fs.statSync(fullPath);
  
  if (stats.isDirectory()) {
    // Remove directory recursively
    fs.rmSync(fullPath, { recursive: true, force: true });
    console.log(`🗂️  Removed directory: ${targetPath}`);
  } else {
    // Remove file
    fs.unlinkSync(fullPath);
    console.log(`📄 Removed file: ${targetPath}`);
  }
}

function updateSmartJarComponent() {
  const smartJarPath = path.join(__dirname, '..', 'src/components/jar/SmartJar.tsx');
  
  const simplifiedContent = `'use client';

import React, { Suspense, forwardRef } from 'react';
import dynamic from 'next/dynamic';
import JarCanvasSkeleton from '../ui/JarCanvasSkeleton';

// Types for the unified jar interface
interface UnifiedJarProps {
  theme?: string;
  autoRotate?: boolean;
  reducedMotion?: boolean;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  className?: string;
  style?: React.CSSProperties;
  enableInteraction?: boolean;
  showDebugInfo?: boolean;
  fallbackContent?: React.ReactNode;
}

interface UnifiedJarRef {
  setTheme: (themeId: string) => void;
  setFillLevel: (level: number) => void;
  announceStatus: (message: string) => void;
}

// Only 2D implementation (3D removed)
const Jar2D = dynamic(() => import('../two-d/Jar2D'), {
  ssr: false,
  loading: () => <JarCanvasSkeleton />
});

// Simplified component that only uses 2D implementation
const SmartJar = forwardRef<UnifiedJarRef, UnifiedJarProps>((props, ref) => {
  console.log('🫙 Using 2D SVG Jar implementation (3D support removed)');

  return (
    <Suspense fallback={<JarCanvasSkeleton />}>
      <Jar2D ref={ref} {...props} />
    </Suspense>
  );
});

SmartJar.displayName = 'SmartJar';

export default SmartJar;
export type { UnifiedJarProps, UnifiedJarRef };`;

  fs.writeFileSync(smartJarPath, simplifiedContent, 'utf8');
  console.log('🔄 Updated SmartJar component to 2D-only');
}

function updateFeatureFlags() {
  const featuresPath = path.join(__dirname, '..', 'src/config/features.ts');
  
  const cleanedContent = `/**
 * Feature Flags Configuration
 * 
 * Control which features are enabled in the application.
 * 3D support has been removed - using 2D SVG implementation only.
 */

export const FEATURE_FLAGS = {
  // 3D implementation removed - always use 2D SVG jars
  USE_3D_JARS: false, // Fixed to false (3D support removed)
  
  // Other feature flags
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
    console.log('📝 Note: 3D support has been permanently removed');
  }
};`;

  fs.writeFileSync(featuresPath, cleanedContent, 'utf8');
  console.log('🎛️  Updated feature flags (3D permanently disabled)');
}

function cleanupImports() {
  console.log('\n📋 Manual cleanup required:');
  console.log('   - Remove any remaining imports of three.js components');
  console.log('   - Update any direct references to JarCanvas components');
  console.log('   - Remove three.js type imports if unused');
  console.log('   - Run "npm run build" to check for any remaining issues');
}

function main() {
  console.log('🧹 Starting 3D Files Cleanup...\n');
  
  // Confirm action
  console.log('⚠️  WARNING: This will permanently remove all 3D-related files and dependencies!');
  console.log('   This action cannot be undone. Make sure you have:');
  console.log('   1. Thoroughly tested the 2D implementation');
  console.log('   2. Backed up your project');
  console.log('   3. Committed your changes to version control\n');
  
  // For safety, we'll just log what would be removed instead of actually removing
  console.log('📁 Files and directories that would be removed:');
  FILES_TO_REMOVE.forEach(file => {
    console.log(`   - ${file}`);
  });
  
  console.log('\n🔧 Actions that would be performed:');
  console.log('   - Remove all 3D-related files and components');
  console.log('   - Update SmartJar component to 2D-only');
  console.log('   - Update feature flags to disable 3D permanently');
  console.log('   - Remove three.js dependencies from package.json');
  
  console.log('\n⚡ To actually perform the cleanup, uncomment the execution lines in this script.');
  console.log('   For now, this script is in "dry-run" mode for safety.');
  
  // Uncomment these lines when you're ready to actually perform the cleanup:
  /*
  console.log('\n🗂️  Removing files...');
  FILES_TO_REMOVE.forEach(removeFileOrDir);
  
  console.log('\n🔄 Updating components...');
  updateSmartJarComponent();
  updateFeatureFlags();
  
  console.log('\n✅ 3D cleanup complete!');
  console.log('   Next steps:');
  console.log('   1. Run "npm install" to update dependencies');
  console.log('   2. Run "npm run dev" to test the application');
  console.log('   3. Run "npm run build" to ensure production build works');
  */
  
  cleanupImports();
}

if (require.main === module) {
  main();
}

module.exports = {
  removeFileOrDir,
  updateSmartJarComponent,
  updateFeatureFlags,
  FILES_TO_REMOVE
};
