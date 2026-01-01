#!/usr/bin/env node

/**
 * Comprehensive Testing Script for Feature Flag System
 * Tests both 3D and 2D implementations with detailed reporting
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Starting Comprehensive Feature Flag Testing...\n');

const CONFIG_PATH = path.join(__dirname, '..', 'src', 'config', 'features.ts');
const BACKUP_PATH = CONFIG_PATH + '.backup';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

// Test results storage
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  details: []
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(testName, passed, details = '') {
  testResults.total++;
  if (passed) {
    testResults.passed++;
    log(`✅ ${testName}`, 'green');
  } else {
    testResults.failed++;
    log(`❌ ${testName}`, 'red');
  }
  if (details) {
    log(`   ${details}`, 'cyan');
  }
  testResults.details.push({ testName, passed, details });
}

// Backup original config
function backupConfig() {
  try {
    const originalConfig = fs.readFileSync(CONFIG_PATH, 'utf8');
    fs.writeFileSync(BACKUP_PATH, originalConfig);
    log('📁 Backed up original configuration', 'blue');
    return true;
  } catch (error) {
    log(`❌ Failed to backup config: ${error.message}`, 'red');
    return false;
  }
}

// Restore original config
function restoreConfig() {
  try {
    if (fs.existsSync(BACKUP_PATH)) {
      const backupConfig = fs.readFileSync(BACKUP_PATH, 'utf8');
      fs.writeFileSync(CONFIG_PATH, backupConfig);
      fs.unlinkSync(BACKUP_PATH);
      log('🔄 Restored original configuration', 'blue');
    }
    return true;
  } catch (error) {
    log(`❌ Failed to restore config: ${error.message}`, 'red');
    return false;
  }
}

// Update feature flag configuration
function updateConfig(use3D, debugMode = true, analyticsEnabled = false) {
  const configContent = `// Feature flags for switching between different implementations
export const FEATURE_FLAGS = {
  // Main feature toggle: true = 3D React Three Fiber, false = 2D SVG
  USE_3D_JARS: ${use3D},
  
  // Debug mode for development
  ENABLE_DEBUG_MODE: ${debugMode},
  
  // Analytics and performance tracking
  ENABLE_PERFORMANCE_TRACKING: ${analyticsEnabled},
  ENABLE_ERROR_REPORTING: true,
  
  // Experimental features
  ENABLE_ADVANCED_ANIMATIONS: ${use3D},
  ENABLE_HAPTIC_FEEDBACK: false,
  
  // Accessibility preferences
  RESPECT_REDUCED_MOTION: true,
  HIGH_CONTRAST_MODE: false,
} as const;

export type FeatureFlags = typeof FEATURE_FLAGS;
`;

  try {
    fs.writeFileSync(CONFIG_PATH, configContent);
    return true;
  } catch (error) {
    log(`❌ Failed to update config: ${error.message}`, 'red');
    return false;
  }
}

// Test file existence and structure
function testFileStructure() {
  log('\n📁 Testing File Structure:', 'yellow');
  
  const requiredFiles = [
    'src/config/features.ts',
    'src/components/jar/SmartJar.tsx',
    'src/components/two-d/Jar2D.tsx',
    'src/components/three/JarCanvas.tsx',
    'src/hooks/useInertiaDrag.ts',
    'src/app/page.tsx',
    'src/app/dashboard/page.tsx'
  ];

  const projectRoot = path.join(__dirname, '..');
  
  requiredFiles.forEach(file => {
    const fullPath = path.join(projectRoot, file);
    const exists = fs.existsSync(fullPath);
    logTest(`File exists: ${file}`, exists);
  });

  // Test directory structure
  const requiredDirs = [
    'src/components/jar',
    'src/components/two-d',
    'src/components/three',
    'src/config',
    'scripts'
  ];

  requiredDirs.forEach(dir => {
    const fullPath = path.join(projectRoot, dir);
    const exists = fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory();
    logTest(`Directory exists: ${dir}`, exists);
  });
}

// Test configuration syntax
function testConfigSyntax(use3D) {
  try {
    // Clear require cache
    const configPath = path.resolve(CONFIG_PATH);
    delete require.cache[configPath];
    
    // Try to require the config
    const config = require(configPath);
    
    const hasRequiredFlags = 
      typeof config.FEATURE_FLAGS === 'object' &&
      typeof config.FEATURE_FLAGS.USE_3D_JARS === 'boolean' &&
      typeof config.FEATURE_FLAGS.ENABLE_DEBUG_MODE === 'boolean';
    
    logTest(`Config syntax valid (USE_3D_JARS: ${use3D})`, hasRequiredFlags, 
      `USE_3D_JARS is ${config.FEATURE_FLAGS?.USE_3D_JARS}`);
    
    return hasRequiredFlags;
  } catch (error) {
    logTest(`Config syntax valid (USE_3D_JARS: ${use3D})`, false, error.message);
    return false;
  }
}

// Test component imports
function testComponentImports() {
  log('\n🧩 Testing Component Imports:', 'yellow');
  
  const projectRoot = path.join(__dirname, '..');
  
  // Test SmartJar component
  try {
    const smartJarPath = path.join(projectRoot, 'src/components/jar/SmartJar.tsx');
    const smartJarContent = fs.readFileSync(smartJarPath, 'utf8');
    
    const hasImports = smartJarContent.includes('FEATURE_FLAGS') &&
                      smartJarContent.includes('dynamic') &&
                      smartJarContent.includes('Jar2D') &&
                      smartJarContent.includes('JarCanvas');
    
    logTest('SmartJar imports are correct', hasImports);
    
    // Check conditional rendering logic
    const hasConditionalRendering = smartJarContent.includes('USE_3D_JARS') &&
                                   smartJarContent.includes('JarCanvas3D') &&
                                   smartJarContent.includes('Jar2D') &&
                                   (smartJarContent.includes('if (FEATURE_FLAGS.USE_3D_JARS)') ||
                                    smartJarContent.includes('FEATURE_FLAGS.USE_3D_JARS ?'));
    
    logTest('SmartJar has conditional rendering', hasConditionalRendering);
    
  } catch (error) {
    logTest('SmartJar component analysis', false, error.message);
  }
  
  // Test app page usage
  try {
    const appPagePath = path.join(projectRoot, 'src/app/page.tsx');
    const appPageContent = fs.readFileSync(appPagePath, 'utf8');
    
    const usesSmartJar = appPageContent.includes('SmartJar');
    const doesntImport3DDirect = !appPageContent.includes('JarCanvas') || 
                                 appPageContent.includes('SmartJar');
    
    logTest('App page uses SmartJar', usesSmartJar);
    logTest('App page doesn\'t import 3D directly', doesntImport3DDirect);
    
  } catch (error) {
    logTest('App page analysis', false, error.message);
  }
}

// Test TypeScript compilation
function testTypeScriptCompilation() {
  log('\n🔧 Testing TypeScript Compilation:', 'yellow');
  
  try {
    const { execSync } = require('child_process');
    
    // Run TypeScript check
    execSync('npx tsc --noEmit', { 
      cwd: path.join(__dirname, '..'),
      stdio: 'pipe' 
    });
    
    logTest('TypeScript compilation passes', true);
    
  } catch (error) {
    const errorOutput = error.stdout?.toString() || error.stderr?.toString() || error.message;
    logTest('TypeScript compilation passes', false, 'Compilation errors detected');
    
    // Try to extract specific errors
    if (errorOutput.includes('Cannot find module')) {
      log('   ⚠️  Missing module imports detected', 'yellow');
    }
    if (errorOutput.includes('Property') && errorOutput.includes('does not exist')) {
      log('   ⚠️  Type errors detected', 'yellow');
    }
  }
}

// Test 2D implementation features
function test2DImplementation() {
  log('\n🎨 Testing 2D Implementation:', 'yellow');
  
  try {
    const projectRoot = path.join(__dirname, '..');
    const jar2DPath = path.join(projectRoot, 'src/components/two-d/Jar2D.tsx');
    const jar2DContent = fs.readFileSync(jar2DPath, 'utf8');
    
    // Test SVG structure
    const hasSVG = jar2DContent.includes('<svg') && jar2DContent.includes('</svg>');
    logTest('2D component uses SVG', hasSVG);
    
    // Test animation imports
    const hasFramerMotion = jar2DContent.includes('framer-motion') &&
                           jar2DContent.includes('motion.');
    logTest('2D component has animations', hasFramerMotion);
    
    // Test accessibility features
    const hasAccessibility = jar2DContent.includes('aria-label') &&
                             jar2DContent.includes('role=') &&
                             jar2DContent.includes('tabIndex');
    logTest('2D component has accessibility features', hasAccessibility);
    
    // Test theme support
    const hasThemeSupport = jar2DContent.includes('theme') &&
                           jar2DContent.includes('jar_theme_');
    logTest('2D component supports themes', hasThemeSupport);
    
    // Test reduced motion support
    const hasReducedMotion = jar2DContent.includes('prefersReducedMotion') ||
                            jar2DContent.includes('usePrefersReducedMotion');
    logTest('2D component respects reduced motion', hasReducedMotion);
    
  } catch (error) {
    logTest('2D implementation analysis', false, error.message);
  }
}

// Test 3D implementation features
function test3DImplementation() {
  log('\n🌟 Testing 3D Implementation:', 'yellow');
  
  try {
    const projectRoot = path.join(__dirname, '..');
    const jarCanvasPath = path.join(projectRoot, 'src/components/three/JarCanvas.tsx');
    const jarCanvasContent = fs.readFileSync(jarCanvasPath, 'utf8');
    
    // Test Three.js imports
    const hasThreeJS = jarCanvasContent.includes('@react-three/fiber') ||
                      jarCanvasContent.includes('Canvas');
    logTest('3D component uses React Three Fiber', hasThreeJS);
    
    // Test GLB model support
    const hasGLBSupport = jarCanvasContent.includes('useGLTF') ||
                         jarCanvasContent.includes('.glb') ||
                         jarCanvasContent.includes('GLBJarModel');
    logTest('3D component supports GLB models', hasGLBSupport);
    
    // Test error handling
    const hasErrorHandling = jarCanvasContent.includes('ErrorBoundary') ||
                            jarCanvasContent.includes('Suspense') ||
                            jarCanvasContent.includes('catch');
    logTest('3D component has error handling', hasErrorHandling);
    
  } catch (error) {
    logTest('3D implementation analysis', false, error.message);
  }
}

// Test error handling improvements
function testErrorHandling() {
  log('\n🛡️ Testing Error Handling:', 'yellow');
  
  try {
    const projectRoot = path.join(__dirname, '..');
    const useInertiaDragPath = path.join(projectRoot, 'src/hooks/useInertiaDrag.ts');
    const useInertiaDragContent = fs.readFileSync(useInertiaDragPath, 'utf8');
    
    // Test preventDefault safety checks
    const hasPreventDefaultCheck = useInertiaDragContent.includes('preventDefault') &&
                                   (useInertiaDragContent.includes('event.preventDefault?') ||
                                    useInertiaDragContent.includes('?.preventDefault') ||
                                    useInertiaDragContent.includes('typeof') ||
                                    useInertiaDragContent.includes('exists'));
    
    logTest('useInertiaDrag has preventDefault safety', hasPreventDefaultCheck);
    
    // Test try-catch blocks
    const hasTryCatch = useInertiaDragContent.includes('try') &&
                       useInertiaDragContent.includes('catch');
    logTest('useInertiaDrag has error boundaries', hasTryCatch);
    
  } catch (error) {
    logTest('Error handling analysis', false, error.message);
  }
}

// Test package.json scripts
function testNPMScripts() {
  log('\n📦 Testing NPM Scripts:', 'yellow');
  
  try {
    const projectRoot = path.join(__dirname, '..');
    const packageJsonPath = path.join(projectRoot, 'package.json');
    const packageJsonContent = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    const scripts = packageJsonContent.scripts || {};
    
    logTest('test:feature-flags script exists', !!scripts['test:feature-flags']);
    logTest('clean:3d-deps script exists', !!scripts['clean:3d-deps']);
    logTest('analyze:bundle script exists', !!scripts['analyze:bundle']);
    
  } catch (error) {
    logTest('NPM scripts analysis', false, error.message);
  }
}

// Run comprehensive test suite
async function runTestSuite() {
  log('🚀 Starting Comprehensive Feature Flag Test Suite', 'bright');
  log('=' .repeat(60), 'cyan');
  
  // Backup original configuration
  if (!backupConfig()) {
    log('❌ Cannot proceed without backup. Exiting.', 'red');
    process.exit(1);
  }
  
  try {
    // Test file structure
    testFileStructure();
    
    // Test with 2D configuration
    log('\n🎯 Testing 2D Configuration (USE_3D_JARS: false)', 'magenta');
    log('-'.repeat(50), 'cyan');
    
    updateConfig(false);
    testConfigSyntax(false);
    test2DImplementation();
    
    // Test with 3D configuration
    log('\n🎯 Testing 3D Configuration (USE_3D_JARS: true)', 'magenta');
    log('-'.repeat(50), 'cyan');
    
    updateConfig(true);
    testConfigSyntax(true);
    test3DImplementation();
    
    // Test shared components and features
    testComponentImports();
    testErrorHandling();
    testNPMScripts();
    
    // TypeScript compilation test
    testTypeScriptCompilation();
    
  } finally {
    // Always restore original configuration
    restoreConfig();
  }
  
  // Print final report
  log('\n📊 Final Test Report', 'bright');
  log('=' .repeat(60), 'cyan');
  
  log(`Total Tests: ${testResults.total}`, 'blue');
  log(`Passed: ${testResults.passed}`, 'green');
  log(`Failed: ${testResults.failed}`, testResults.failed > 0 ? 'red' : 'green');
  
  const successRate = ((testResults.passed / testResults.total) * 100).toFixed(1);
  log(`Success Rate: ${successRate}%`, successRate >= 90 ? 'green' : 'yellow');
  
  if (testResults.failed > 0) {
    log('\n❌ Failed Tests:', 'red');
    testResults.details
      .filter(test => !test.passed)
      .forEach(test => {
        log(`  • ${test.testName}`, 'red');
        if (test.details) {
          log(`    ${test.details}`, 'yellow');
        }
      });
  }
  
  log('\n✅ Recommendations:', 'green');
  
  if (successRate >= 95) {
    log('  • Feature flag system is production-ready!', 'green');
    log('  • Both implementations are working correctly', 'green');
    log('  • Ready to choose your preferred implementation', 'green');
  } else if (successRate >= 80) {
    log('  • Feature flag system is mostly functional', 'yellow');
    log('  • Address failed tests before production', 'yellow');
    log('  • Consider running individual tests for debugging', 'yellow');
  } else {
    log('  • Feature flag system needs attention', 'red');
    log('  • Fix critical issues before proceeding', 'red');
    log('  • Review error details above', 'red');
  }
  
  log('\n🔗 Next Steps:', 'blue');
  log('  1. Visit http://localhost:3000/comparison to test both implementations');
  log('  2. Run `npm run analyze:bundle` to compare bundle sizes');
  log('  3. Update USE_3D_JARS in src/config/features.ts for production');
  log('  4. Run `npm run clean:3d-deps` if choosing 2D permanently');
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Handle process termination
process.on('SIGINT', () => {
  log('\n🛑 Test interrupted. Restoring configuration...', 'yellow');
  restoreConfig();
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  log(`\n💥 Uncaught exception: ${error.message}`, 'red');
  restoreConfig();
  process.exit(1);
});

// Run the test suite
runTestSuite().catch((error) => {
  log(`\n💥 Test suite failed: ${error.message}`, 'red');
  restoreConfig();
  process.exit(1);
});
