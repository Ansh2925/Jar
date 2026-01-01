# 3D/2D Feature Flag System

This project includes a feature flag system that allows you to toggle between 3D React Three Fiber implementation and lightweight 2D SVG implementation of the jar visualization.

## Current Configuration

- **Feature Flag**: `USE_3D_JARS = false`
- **Active Implementation**: 2D SVG Jars (lightweight)
- **Fallback**: 3D React Three Fiber available when flag is `true`

## Quick Toggle

Edit `src/config/features.ts`:

```typescript
export const USE_3D_JARS = false; // Set to true for 3D implementation
```

## Implementations Comparison

### 2D SVG Implementation (`USE_3D_JARS = false`)
- **Component**: `src/components/two-d/Jar2D.tsx`
- **Technology**: SVG + Framer Motion animations
- **Bundle Size**: Lightweight (~50KB smaller)
- **Performance**: Fast on all devices
- **Browser Support**: Universal
- **Features**:
  - Animated SVG jar with fill levels
  - Floating notes with physics-like movement
  - Theme switching (colors)
  - Full accessibility support
  - Reduced motion compliance
  - Mobile-optimized

### 3D React Three Fiber Implementation (`USE_3D_JARS = true`)
- **Component**: `src/components/three/JarCanvas.tsx`
- **Technology**: Three.js + React Three Fiber
- **Bundle Size**: Larger (~2MB total with dependencies)
- **Performance**: Requires WebGL support
- **Browser Support**: Modern browsers with WebGL
- **Features**:
  - Real 3D jar with GLB model loading
  - Advanced materials (glass, reflections)
  - Interactive camera controls
  - Floating 3D notes particles
  - Advanced lighting and shadows
  - Drag interactions with inertia

## Testing Both Implementations

### 1. Manual Testing

Edit `src/config/features.ts` and restart your dev server:

```bash
# Test 2D implementation
USE_3D_JARS = false
npm run dev

# Test 3D implementation  
USE_3D_JARS = true
npm run dev
```

### 2. Automated Testing Script

```bash
npm run test:feature-flags
```

This script will guide you through testing both implementations systematically.

### 3. Development Toggle

In development mode, you'll see a feature flag toggle in the bottom-left corner that shows the current configuration.

## Key Differences to Test

### Functionality
- [ ] Jar rendering and animations
- [ ] Note display and interactions
- [ ] Theme switching
- [ ] Responsive design (mobile/desktop)
- [ ] Performance on older devices

### Accessibility
- [ ] Keyboard navigation
- [ ] Screen reader compatibility  
- [ ] Reduced motion preferences
- [ ] Focus indicators
- [ ] ARIA labels and descriptions

### Error Handling
- [ ] JavaScript disabled fallback
- [ ] WebGL not supported (3D only)
- [ ] GLB loading failures (3D only)
- [ ] Network connectivity issues

## Production Decision

### Choose 2D if:
- Target audience includes older devices
- Bundle size is a concern
- Simplicity and reliability are priorities
- Universal browser support needed
- Performance is critical

### Choose 3D if:
- Visual impact is a priority
- Target audience has modern devices
- Interactive experience is important
- WebGL is widely supported in your userbase
- Bundle size is not a concern

## Cleanup Process

Once you've decided on an implementation:

### Option A: Keep 2D (Remove 3D)

```bash
# Remove 3D dependencies and files
npm run clean:3d-deps

# This will:
# 1. Uninstall three.js packages
# 2. Remove 3D component files  
# 3. Update SmartJar to 2D-only
# 4. Clean up unused imports
```

### Option B: Keep 3D (Remove 2D)

```bash
# Manually remove 2D files:
rm -rf src/components/two-d/
# Update SmartJar.tsx to only import 3D components
# Set USE_3D_JARS = true permanently
```

## File Structure

```
src/
├── config/
│   └── features.ts              # Feature flag configuration
├── components/
│   ├── jar/
│   │   └── SmartJar.tsx         # Smart component (switches implementations)
│   ├── two-d/
│   │   └── Jar2D.tsx            # 2D SVG implementation
│   ├── three/
│   │   ├── JarCanvas.tsx        # 3D main component
│   │   ├── JarHeroScene.tsx     # 3D scene setup
│   │   └── FloatingNotes.tsx    # 3D floating particles
│   └── debug/
│       └── FeatureFlagToggle.tsx # Dev-only flag display
scripts/
├── test-feature-flags.js        # Testing script
└── clean-3d-files.js           # 3D cleanup script
```

## Bundle Analysis

Run these commands to analyze bundle size differences:

```bash
# Build with 2D
USE_3D_JARS=false npm run build

# Build with 3D  
USE_3D_JARS=true npm run build

# Compare .next/static/chunks/ sizes
```

## Migration Guide

### From 3D to 2D
1. Set `USE_3D_JARS = false`
2. Test thoroughly 
3. Run cleanup script when satisfied

### From 2D to 3D
1. Set `USE_3D_JARS = true`
2. Ensure GLB files are available in `public/glb/`
3. Test WebGL compatibility
4. Monitor performance metrics

## Troubleshooting

### 2D Issues
- SVG not rendering: Check browser support for SVG animations
- Performance on mobile: Reduce number of floating notes
- Animation jank: Enable reduced motion

### 3D Issues  
- White screen: Check browser WebGL support
- GLB loading errors: Verify files exist in public/glb/
- Performance issues: Reduce particle count or quality settings
- Memory leaks: Ensure proper Three.js cleanup

## Best Practices

1. **Test Early**: Don't wait until production to test both implementations
2. **Monitor Metrics**: Track performance, load times, and error rates  
3. **User Feedback**: A/B test with real users if possible
4. **Progressive Enhancement**: Consider 2D as baseline with 3D as enhancement
5. **Accessibility First**: Ensure both implementations meet WCAG standards

---

*This feature flag system allows you to make data-driven decisions about which implementation best serves your users.*
