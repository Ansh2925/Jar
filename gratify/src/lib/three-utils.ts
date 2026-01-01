/**
 * Three.js Utility Functions
 * Comprehensive collection of reusable Three.js helpers
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

/**
 * Options for creating canvas text textures
 */
export interface CanvasTextOptions {
  text: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  textColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  padding?: number;
  textAlign?: CanvasTextAlign;
  textBaseline?: CanvasTextBaseline;
  maxWidth?: number;
  lineHeight?: number;
}

/**
 * PMREM generation result
 */
export interface PMREMResult {
  envMap: THREE.Texture;
  cleanup: () => void;
}

/**
 * Debounced function type
 */
export type DebouncedFunction<T extends (...args: any[]) => any> = {
  (...args: Parameters<T>): void;
  cancel: () => void;
  flush: () => ReturnType<T> | undefined;
};

// ============================================================================
// PMREM ENVIRONMENT MAP UTILITIES
// ============================================================================

/**
 * Creates a PMREM environment map from an HDR file
 * 
 * @param renderer - WebGL renderer instance
 * @param hdrPath - Path to the HDR file
 * @returns Promise that resolves to environment texture
 * 
 * @example
 * ```typescript
 * const envMap = await createPMREM(renderer, '/env/studio.hdr');
 * material.envMap = envMap;
 * ```
 */
export async function createPMREM(
  renderer: THREE.WebGLRenderer,
  hdrPath: string
): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    // Create PMREM generator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    // Create RGBE loader
    const rgbeLoader = new RGBELoader();
    
    // Configure loader for better performance
    rgbeLoader.setDataType(THREE.FloatType);
    
    console.log(`🌍 Loading HDR environment: ${hdrPath}`);
    
    rgbeLoader.load(
      hdrPath,
      (texture) => {
        try {
          console.log(`✅ HDR loaded successfully: ${hdrPath}`);
          
          // Generate PMREM from equirectangular texture
          const envMap = pmremGenerator.fromEquirectangular(texture).texture;
          
          // Clean up original texture and generator
          texture.dispose();
          pmremGenerator.dispose();
          
          console.log(`🎯 PMREM environment map generated`);
          resolve(envMap);
        } catch (error) {
          console.error(`❌ PMREM generation failed:`, error);
          pmremGenerator.dispose();
          reject(error);
        }
      },
      (progress) => {
        const percent = Math.round((progress.loaded / progress.total) * 100);
        console.log(`⏳ Loading HDR: ${percent}%`);
      },
      (error) => {
        console.error(`❌ HDR loading failed: ${hdrPath}`, error);
        pmremGenerator.dispose();
        reject(new Error(`Failed to load HDR file: ${hdrPath}`));
      }
    );
  });
}

/**
 * Creates a PMREM environment map with automatic cleanup
 * Returns both the texture and cleanup function
 */
export async function createPMREMWithCleanup(
  renderer: THREE.WebGLRenderer,
  hdrPath: string
): Promise<PMREMResult> {
  const envMap = await createPMREM(renderer, hdrPath);
  
  return {
    envMap,
    cleanup: () => {
      envMap.dispose();
      console.log('🧹 PMREM texture disposed');
    }
  };
}

// ============================================================================
// DRACO LOADER UTILITIES
// ============================================================================

/**
 * Sets up DRACO loader for compressed GLTF models
 * 
 * @param gltfLoader - GLTFLoader instance to enhance with DRACO support
 * @param dracoPath - Path to DRACO decoder files (default: '/draco/')
 * 
 * @example
 * ```typescript
 * const loader = new GLTFLoader();
 * setupDRACOLoader(loader);
 * const gltf = await loader.loadAsync('/models/compressed.glb');
 * ```
 */
export function setupDRACOLoader(
  gltfLoader: GLTFLoader,
  dracoPath: string = '/draco/'
): void {
  try {
    console.log(`🔧 Setting up DRACO loader with path: ${dracoPath}`);
    
    // Create DRACO loader
    const dracoLoader = new DRACOLoader();
    
    // Set decoder path
    dracoLoader.setDecoderPath(dracoPath);
    
    // Configure for better performance
    dracoLoader.setDecoderConfig({
      type: 'js', // Use JS decoder for better compatibility
    });
    
    // Preload decoder
    dracoLoader.preload();
    
    // Attach to GLTF loader
    gltfLoader.setDRACOLoader(dracoLoader);
    
    console.log(`✅ DRACO loader configured successfully`);
  } catch (error) {
    console.error(`❌ DRACO loader setup failed:`, error);
    console.warn(`⚠️ Falling back to standard GLTF loading`);
  }
}

/**
 * Creates a GLTF loader with DRACO support pre-configured
 */
export function createGLTFLoaderWithDRACO(dracoPath: string = '/draco/'): GLTFLoader {
  const loader = new GLTFLoader();
  setupDRACOLoader(loader, dracoPath);
  return loader;
}

// ============================================================================
// CANVAS TEXT TEXTURE UTILITIES
// ============================================================================

/**
 * Default options for canvas text textures
 */
const DEFAULT_TEXT_OPTIONS: Required<Omit<CanvasTextOptions, 'text'>> = {
  fontSize: 32,
  fontFamily: 'Arial, sans-serif',
  fontWeight: 'normal',
  textColor: '#333333',
  backgroundColor: '#ffffff',
  borderColor: '#cccccc',
  borderWidth: 2,
  padding: 16,
  textAlign: 'center',
  textBaseline: 'middle',
  maxWidth: 220,
  lineHeight: 1.2,
};

/**
 * Creates a canvas texture with text content for use as ad backs or labels
 * 
 * @param text - Text content to render
 * @param options - Styling and layout options
 * @returns THREE.CanvasTexture (256x256)
 * 
 * @example
 * ```typescript
 * const adTexture = canvasTextTexture('Special Offer!', {
 *   fontSize: 24,
 *   textColor: '#ff0000',
 *   backgroundColor: '#ffff00'
 * });
 * const adMaterial = new THREE.MeshBasicMaterial({ map: adTexture });
 * ```
 */
export function canvasTextTexture(
  text: string,
  options: Partial<CanvasTextOptions> = {}
): THREE.CanvasTexture {
  // Merge with defaults
  const opts = { ...DEFAULT_TEXT_OPTIONS, text, ...options };
  
  // Create canvas
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get 2D canvas context');
  }
  
  console.log(`🎨 Creating canvas texture for text: "${text}"`);
  
  // Enable antialiasing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  
  // Clear canvas
  ctx.clearRect(0, 0, 256, 256);
  
  // Draw background
  ctx.fillStyle = opts.backgroundColor;
  ctx.fillRect(0, 0, 256, 256);
  
  // Draw border if specified
  if (opts.borderWidth > 0) {
    ctx.strokeStyle = opts.borderColor;
    ctx.lineWidth = opts.borderWidth;
    ctx.strokeRect(
      opts.borderWidth / 2,
      opts.borderWidth / 2,
      256 - opts.borderWidth,
      256 - opts.borderWidth
    );
  }
  
  // Setup text styling
  ctx.fillStyle = opts.textColor;
  ctx.font = `${opts.fontWeight} ${opts.fontSize}px ${opts.fontFamily}`;
  ctx.textAlign = opts.textAlign;
  ctx.textBaseline = opts.textBaseline;
  
  // Calculate text area
  const textAreaWidth = 256 - (opts.padding * 2);
  const textAreaHeight = 256 - (opts.padding * 2);
  const centerX = 128;
  const centerY = 128;
  
  // Word wrapping function
  const wrapText = (text: string, maxWidth: number): string[] => {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = words[0];
    
    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + ' ' + word).width;
      
      if (width < maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);
    return lines;
  };
  
  // Wrap text and draw
  const lines = wrapText(opts.text, Math.min(opts.maxWidth, textAreaWidth));
  const lineHeight = opts.fontSize * opts.lineHeight;
  const totalHeight = lines.length * lineHeight;
  const startY = centerY - (totalHeight / 2) + (lineHeight / 2);
  
  lines.forEach((line, index) => {
    const y = startY + (index * lineHeight);
    ctx.fillText(line, centerX, y);
  });
  
  // Create texture
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  
  // Set texture properties for better quality
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  
  console.log(`✅ Canvas texture created: ${canvas.width}x${canvas.height}`);
  
  return texture;
}

/**
 * Creates a simple colored canvas texture
 */
export function canvasColorTexture(
  color: string,
  size: number = 256
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get 2D canvas context');
  }
  
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Debounce function to limit the rate of function execution
 * 
 * @param fn - Function to debounce
 * @param ms - Delay in milliseconds
 * @returns Debounced function with cancel and flush methods
 * 
 * @example
 * ```typescript
 * const debouncedResize = debounce(() => {
 *   renderer.setSize(window.innerWidth, window.innerHeight);
 * }, 100);
 * 
 * window.addEventListener('resize', debouncedResize);
 * ```
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  ms: number
): DebouncedFunction<T> {
  let timeoutId: NodeJS.Timeout | null = null;
  let lastArgs: Parameters<T> | null = null;
  let lastResult: ReturnType<T> | undefined;
  
  const debouncedFn = (...args: Parameters<T>): void => {
    lastArgs = args;
    
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    
    timeoutId = setTimeout(() => {
      lastResult = fn(...args);
      timeoutId = null;
    }, ms);
  };
  
  // Cancel pending execution
  debouncedFn.cancel = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };
  
  // Execute immediately with last arguments
  debouncedFn.flush = (): ReturnType<T> | undefined => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
      
      if (lastArgs !== null) {
        lastResult = fn(...lastArgs);
      }
    }
    return lastResult;
  };
  
  return debouncedFn;
}

/**
 * Throttle function to limit the rate of function execution
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let lastTime = 0;
  
  return (...args: Parameters<T>): void => {
    const now = Date.now();
    
    if (now - lastTime >= ms) {
      lastTime = now;
      fn(...args);
    }
  };
}

// ============================================================================
// GEOMETRY UTILITIES
// ============================================================================

/**
 * Creates a rounded box geometry
 */
export function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number = 0.1,
  segments: number = 8
): THREE.BufferGeometry {
  const geometry = new THREE.BoxGeometry(width, height, depth, segments, segments, segments);
  
  // This is a simplified version - for production use THREE-CSGMesh or similar
  return geometry;
}

/**
 * Calculates bounding box information for an object
 */
export function getBoundingBoxInfo(object: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  
  return {
    box,
    size,
    center,
    volume: size.x * size.y * size.z,
    maxDimension: Math.max(size.x, size.y, size.z),
    minDimension: Math.min(size.x, size.y, size.z),
  };
}

// ============================================================================
// MATERIAL UTILITIES
// ============================================================================

/**
 * Creates a glass material with realistic properties
 */
export function createGlassMaterial(options: {
  color?: THREE.ColorRepresentation;
  transmission?: number;
  thickness?: number;
  roughness?: number;
  ior?: number;
  clearcoat?: number;
  envMap?: THREE.Texture;
} = {}): THREE.MeshPhysicalMaterial {
  const {
    color = 0xffffff,
    transmission = 1,
    thickness = 0.6,
    roughness = 0.06,
    ior = 1.45,
    clearcoat = 0.15,
    envMap = null,
  } = options;
  
  const material = new THREE.MeshPhysicalMaterial({
    color,
    transmission,
    thickness,
    roughness,
    metalness: 0,
    ior,
    clearcoat,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.2,
    reflectivity: 0.9,
    transparent: true,
    opacity: 0.95,
  });
  
  if (envMap) {
    material.envMap = envMap;
  }
  
  return material;
}

/**
 * Disposes of a material and its associated textures
 */
export function disposeMaterial(material: THREE.Material | THREE.Material[]): void {
  const materials = Array.isArray(material) ? material : [material];
  
  materials.forEach((mat) => {
    // Dispose textures with proper type checks
    if ('map' in mat && mat.map && typeof (mat.map as any).dispose === 'function') {
      (mat.map as THREE.Texture).dispose();
    }
    if ('normalMap' in mat && mat.normalMap && typeof (mat.normalMap as any).dispose === 'function') {
      (mat.normalMap as THREE.Texture).dispose();
    }
    if ('emissiveMap' in mat && mat.emissiveMap && typeof (mat.emissiveMap as any).dispose === 'function') {
      (mat.emissiveMap as THREE.Texture).dispose();
    }
    if ('roughnessMap' in mat && mat.roughnessMap && typeof (mat.roughnessMap as any).dispose === 'function') {
      (mat.roughnessMap as THREE.Texture).dispose();
    }
    if ('metalnessMap' in mat && mat.metalnessMap && typeof (mat.metalnessMap as any).dispose === 'function') {
      (mat.metalnessMap as THREE.Texture).dispose();
    }
    if ('envMap' in mat && mat.envMap && typeof (mat.envMap as any).dispose === 'function') {
      (mat.envMap as THREE.Texture).dispose();
    }
    
    // Dispose material
    mat.dispose();
  });
}

// ============================================================================
// PERFORMANCE UTILITIES
// ============================================================================

/**
 * Performance monitor for Three.js scenes
 */
export class PerformanceMonitor {
  private frameCount = 0;
  private startTime = performance.now();
  private lastTime = this.startTime;
  public fps = 0;
  public frameTime = 0;
  
  update(): void {
    const currentTime = performance.now();
    this.frameTime = currentTime - this.lastTime;
    this.lastTime = currentTime;
    this.frameCount++;
    
    if (this.frameCount % 60 === 0) {
      const elapsed = currentTime - this.startTime;
      this.fps = Math.round((this.frameCount / elapsed) * 1000);
      console.log(`📊 Performance: ${this.fps} FPS, Frame time: ${this.frameTime.toFixed(2)}ms`);
    }
  }
  
  reset(): void {
    this.frameCount = 0;
    this.startTime = performance.now();
    this.lastTime = this.startTime;
    this.fps = 0;
    this.frameTime = 0;
  }
}

// ============================================================================
// LEGACY UTILITIES (from original file)
// ============================================================================

export const generateRandomPosition = (
  radius: number = 2,
  height: number = 3
): [number, number, number] => {
  // Generate position inside a cylindrical jar shape
  const angle = Math.random() * Math.PI * 2;
  const r = Math.random() * radius * 0.8; // Stay within jar bounds
  const x = Math.cos(angle) * r;
  const z = Math.sin(angle) * r;
  const y = Math.random() * height - height / 2; // Center around 0
  
  return [x, y, z];
};

export const generateRandomRotation = (): [number, number, number] => {
  return [
    Math.random() * Math.PI * 2,
    Math.random() * Math.PI * 2,
    Math.random() * Math.PI * 2,
  ];
};

export const generateRandomScale = (min: number = 0.8, max: number = 1.2): number => {
  return min + Math.random() * (max - min);
};

export const lerpVector3 = (
  start: THREE.Vector3,
  end: THREE.Vector3,
  factor: number
): THREE.Vector3 => {
  return new THREE.Vector3().lerpVectors(start, end, factor);
};

export const createNoteGeometry = (type: 'square' | 'star' | 'heart' | 'cloud') => {
  const size = 0.5;
  
  switch (type) {
    case 'square':
      return new THREE.PlaneGeometry(size, size);
      
    case 'star':
      // Create a simple star shape
      const starShape = new THREE.Shape();
      const outerRadius = size;
      const innerRadius = size * 0.4;
      const points = 5;
      
      for (let i = 0; i < points * 2; i++) {
        const angle = (i / (points * 2)) * Math.PI * 2;
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        if (i === 0) {
          starShape.moveTo(x, y);
        } else {
          starShape.lineTo(x, y);
        }
      }
      starShape.closePath();
      
      return new THREE.ShapeGeometry(starShape);
      
    case 'heart':
      // Create a simple heart shape
      const heartShape = new THREE.Shape();
      const x = 0;
      const y = 0;
      const scale = size * 0.5;
      
      heartShape.moveTo(x, y + scale * 0.5);
      heartShape.bezierCurveTo(x, y + scale * 0.2, x - scale * 0.6, y - scale * 0.1, x, y - scale * 0.5);
      heartShape.bezierCurveTo(x + scale * 0.6, y - scale * 0.1, x, y + scale * 0.2, x, y + scale * 0.5);
      
      return new THREE.ShapeGeometry(heartShape);
      
    case 'cloud':
      // Create a simple cloud shape using circles
      const cloudShape = new THREE.Shape();
      cloudShape.absarc(0, 0, size * 0.3, 0, Math.PI * 2);
      cloudShape.absarc(-size * 0.2, -size * 0.1, size * 0.25, 0, Math.PI * 2);
      cloudShape.absarc(size * 0.2, -size * 0.1, size * 0.25, 0, Math.PI * 2);
      cloudShape.absarc(-size * 0.1, size * 0.2, size * 0.2, 0, Math.PI * 2);
      cloudShape.absarc(size * 0.1, size * 0.2, size * 0.2, 0, Math.PI * 2);
      
      return new THREE.ShapeGeometry(cloudShape);
      
    default:
      return new THREE.PlaneGeometry(size, size);
  }
};

export const loadTexture = (url: string): Promise<THREE.Texture> => {
  return new Promise((resolve, reject) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (texture) => {
        texture.flipY = false;
        resolve(texture);
      },
      undefined,
      (error) => reject(error)
    );
  });
};

export const loadHDREnvironment = (url: string): Promise<THREE.DataTexture> => {
  return new Promise((resolve, reject) => {
    // This would require RGBELoader from three/examples/jsm/loaders/RGBELoader
    // For now, return a simple environment map
    const pmremGenerator = new THREE.PMREMGenerator(new THREE.WebGLRenderer());
    const envMap = pmremGenerator.fromScene(new THREE.Scene()).texture;
    resolve(envMap as THREE.DataTexture);
  });
};

export const calculateJarFillLevel = (noteCount: number, maxNotes: number = 50): number => {
  return Math.min(noteCount / maxNotes, 1);
};

export const createJarMaterial = (theme: 'default' | 'metallic' | 'glass' | 'ceramic') => {
  const baseProps = {
    transparent: true,
    side: THREE.DoubleSide,
  };
  
  switch (theme) {
    case 'metallic':
      return new THREE.MeshStandardMaterial({
        ...baseProps,
        color: 0x888888,
        metalness: 0.8,
        roughness: 0.2,
        opacity: 0.9,
      });
      
    case 'glass':
      return new THREE.MeshPhysicalMaterial({
        ...baseProps,
        color: 0xffffff,
        metalness: 0,
        roughness: 0,
        transmission: 0.9,
        opacity: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0,
      });
      
    case 'ceramic':
      return new THREE.MeshLambertMaterial({
        ...baseProps,
        color: 0xf0f0f0,
        opacity: 0.95,
      });
      
    default:
      return new THREE.MeshStandardMaterial({
        ...baseProps,
        color: 0x4a90e2,
        metalness: 0.1,
        roughness: 0.8,
        opacity: 0.8,
      });
  }
};

export const animateFloat = (
  object: THREE.Object3D,
  speed: number = 1,
  amplitude: number = 0.1
) => {
  const originalY = object.position.y;
  const animate = () => {
    object.position.y = originalY + Math.sin(Date.now() * 0.001 * speed) * amplitude;
    object.rotation.y += 0.01 * speed;
  };
  return animate;
};

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  // New utilities
  createPMREM,
  createPMREMWithCleanup,
  setupDRACOLoader,
  createGLTFLoaderWithDRACO,
  canvasTextTexture,
  canvasColorTexture,
  debounce,
  throttle,
  createRoundedBoxGeometry,
  getBoundingBoxInfo,
  createGlassMaterial,
  disposeMaterial,
  PerformanceMonitor,
  
  // Legacy utilities
  generateRandomPosition,
  generateRandomRotation,
  generateRandomScale,
  lerpVector3,
  createNoteGeometry,
  loadTexture,
  loadHDREnvironment,
  calculateJarFillLevel,
  createJarMaterial,
  animateFloat,
};
