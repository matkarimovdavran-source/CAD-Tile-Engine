
import * as THREE from 'three';
import { TileConfig } from '../types';

export const createTileTexture = (color: string, config: TileConfig): THREE.CanvasTexture | null => {
  const canvas = document.createElement('canvas');
  const size = 1024; // High-res for crisp lines
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Grout Area: Pure Black for maximum contrast with vibrant colors
  ctx.fillStyle = '#000000'; 
  ctx.fillRect(0, 0, size, size);

  // Calculate tile area vs gap area
  const visualGap = Math.max(config.gap * 2.5, 10); 
  const gapRatioW = visualGap / (config.width + config.gap);
  const gapRatioH = visualGap / (config.height + config.gap);
  
  const tileW = size * (1 - gapRatioW);
  const tileH = size * (1 - gapRatioH);

  // Main saturated tile face
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, tileW, tileH);

  // Realistic shading
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, tileH - 16, tileW, 16); // Bottom
  ctx.fillRect(tileW - 16, 0, 16, tileH); // Right

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(0, 0, tileW, 10); // Top
  ctx.fillRect(0, 0, 10, tileH); // Left

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 16;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  
  return texture;
};
