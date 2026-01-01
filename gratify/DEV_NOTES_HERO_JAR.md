# Gratify Immersive Hero Jar Implementation - Dev Notes (Enhanced)
Generated: August 14, 2025

## Major Improvements Applied
1. **Enhanced Jar Shape**: Improved lathe profile with 128 segments + explicit base disc
2. **Better Auto-fit**: Base positioned 12% above bottom with 2% safety margin
3. **Telephoto Camera**: Narrower FOV (42°) and stepped-back position (560z) for less distortion
4. **Material Tuning**: Reduced envMapIntensity (0.9), increased roughness (0.08) for contour visibility
5. **Enhanced Lighting**: Added subtle fill light from below to reveal jar base details
6. **Improved Card Layout**: Repositioned higher (10vh) and narrower (36%) with backdrop blur
7. **Soft Floor Shadow**: Visual grounding element for jar base

## Immersive Layout Implementation
- **Canvas size**: Full viewport (100vw × 100vh) - immersive focal point
- **Hero copy**: Repositioned higher and narrower for better jar visibility
- **Z-index hierarchy**: Canvas (z-10), copy overlay (z-22), controls (z-30), modal (z-50)
- **Camera settings**: position [0, 120, 560], fov: 42° - telephoto feel, less distortion

## Enhanced Auto-fit Algorithm
Uses improved positioning logic:
1. **Base height**: Raised to 12% above bottom (was 8%)
2. **Safety margin**: Added 2% extra offset to prevent clipping
3. **Camera distance**: Updated to 560z for telephoto perspective
4. **Recompute**: On resize with 200ms debounce

## Improved Jar Shape (Lathe Profile)
```javascript
const profile = [
  [0.00, 0.00],   // ground
  [0.28, 0.02],   // wider base
  [0.42, 0.06],
  [0.56, 0.12],
  [0.74, 0.30],
  [0.84, 0.56],
  [0.86, 0.90],   // shoulder
  [0.84, 1.12],   // pronounced neck
  [0.78, 1.26],
  [0.66, 1.34],
  [0.48, 1.38],
  [0.32, 1.36],
  [0.16, 1.28],
  [0.08, 1.20],
  [0.00, 1.14]    // rim
];
```
- **128 segments**: Smoother curves and rim definition
- **Base disc**: Explicit RingGeometry for visible bottom rim
- **Concave base**: Slight concavity for realistic jar appearance

## Enhanced Material Properties (MeshPhysicalMaterial)
- transmission: 1
- thickness: 0.6
- roughness: 0.08 (increased for contour visibility)
- metalness: 0
- ior: 1.45
- clearcoat: 0.15
- clearcoatRoughness: 0.05
- envMapIntensity: 0.9 (reduced to prevent washout)
- reflectivity: 0.9
- color: 0xffffff

## Enhanced Lighting System
- **Ambient**: 0.4 intensity base illumination
- **Directional**: [5, 10, 5] position, 0.8 intensity with shadows
- **Fill light**: [0, -120, 0] subtle point light (0.12 intensity, warm color) for bottom contour visibility

## Improved Card Layout & Positioning
```css
.hero-copy {
  position: absolute;
  left: 6%;
  top: 10vh;              /* moved higher */
  width: 36%;             /* narrower for jar visibility */
  min-width: 360px;
  background: rgba(255,255,255,0.78);
  backdrop-filter: blur(6px) saturate(1.05);
  border-radius: 14px;
  padding: 34px;
  box-shadow: 0 30px 60px rgba(12,14,20,0.12);
}
```
- **Higher positioning**: 10vh (was 8vh) - no longer covers jar base
- **Narrower width**: 36% (was 48%) - more jar visibility
- **Backdrop blur**: Enhanced readability while maintaining immersion
- **Responsive**: 88% width on mobile/tablet with adjusted positioning

## Visual Grounding Elements
- **Soft shadow**: 1.6×1.6 plane under jar base
- **Shadow material**: Black, 6% opacity, auto-scales with jar
- **Position**: 0.02 units below base to avoid z-fighting
- **Scale**: 8×8 relative to model (scales with auto-fit)

## Performance & Accessibility
- Canvas pointer events: Container disabled, canvas enabled for interaction
- DPR optimization: Capped at 2.0 for performance
- Reduced motion support: Complete animation disable
- Keyboard navigation: Arrow keys for 15° rotation increments
- Screen reader support: Proper ARIA labels and descriptions

## Asset Paths & Fallbacks
- GLB model: `public/glb/jar_theme_ref.glb` (graceful fallback)
- Environment: drei preset "sunset" for compatibility
- Static fallback: `public/images/jar_ref_fallback.svg` (82vh sizing)
- WebGL fallback: Automatic detection and switching

## Camera & Visual Tuning
- **Position**: [0, 120, 560] - stepped back for telephoto effect
- **FOV**: 42° (narrowed from 45°) - less distortion, more dramatic
- **Look-at**: [0, 0.12, 0] - slight downward angle for jar framing
- **Auto-fit target**: 82% viewport height with improved base visibility

This enhanced implementation creates a more visually compelling and properly grounded jar hero while maintaining full interactivity and accessibility.
