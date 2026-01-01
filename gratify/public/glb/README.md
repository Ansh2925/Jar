# GLB Models Directory

This directory contains 3D model files (.glb) for the gratitude jar themes.

## Expected Files

Place your GLB model files here with the following naming convention:

- `jar_theme_01.glb` - Default glass jar theme
- `jar_theme_02.glb` - Alternative jar design
- `jar_theme_03.glb` - Another jar variation
- etc.

## Model Requirements

- **Format**: GLB (Binary glTF)
- **Compression**: DRACO compression recommended for smaller file sizes
- **Materials**: Should work well with PBR materials (transmission, roughness, etc.)
- **Scale**: Optimized for display in a 3D scene
- **Naming**: Jar parts should include 'jar', 'glass', or 'lid' in mesh names for material application

## Fallback Behavior

If GLB files are not present, the application will automatically use a procedural jar geometry as fallback. This ensures the app works even without custom 3D models.

## Creating GLB Files

1. Model your jar in Blender, Maya, or another 3D software
2. Export as GLB with DRACO compression
3. Test in online GLB viewers before adding to app
4. Place in this directory with proper naming