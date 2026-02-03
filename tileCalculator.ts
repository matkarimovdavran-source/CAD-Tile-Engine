
import { Point2D, WallSegment, TileConfig, TileResult, SegmentType } from './types';

export class TileCalculator {
  
  /**
   * Calculates tiles for a single wall segment (unwrapped surface)
   */
  static calculateWallTiles(
    wallLength: number, 
    wallHeight: number, 
    config: TileConfig
  ): TileResult {
    const effectiveW = config.width + config.gap;
    const effectiveH = config.height + config.gap;

    const cols = wallLength / effectiveW;
    const rows = wallHeight / effectiveH;

    const totalNeeded = Math.ceil(cols) * Math.ceil(rows);
    const wholeTiles = Math.floor(cols) * Math.floor(rows);
    
    return {
      totalCount: totalNeeded,
      wholeTiles: wholeTiles,
      cutTiles: totalNeeded - wholeTiles,
      wastePercentage: ((totalNeeded * (config.width * config.height) - (wallLength * wallHeight)) / (totalNeeded * config.width * config.height)) * 100,
      area: (wallLength * wallHeight) / 1000000 // Area in m²
    };
  }

  /**
   * Calculates floor tiles using a simplified bounding box approach 
   * (Standard CAD logic: Scanline clipping or grid intersection)
   */
  static calculateFloorTiles(
    roomPolygon: Point2D[], 
    config: TileConfig
  ): TileResult {
    // 1. Get Bounding Box
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    roomPolygon.forEach(p => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    });

    const roomWidth = maxX - minX;
    const roomHeight = maxY - minY;

    // 2. Simple area-based estimation with waste factor for complex shapes
    // In a real CAD, we'd iterate the grid and check `isPointInPolygon`
    const roomArea = this.calculatePolygonArea(roomPolygon);
    const tileArea = config.width * config.height;
    
    // Approximation for non-rect shapes: more cuts = more waste
    const complexityFactor = roomPolygon.length > 4 ? 1.15 : 1.05;
    const totalCount = Math.ceil((roomArea / tileArea) * complexityFactor);
    
    return {
      totalCount,
      wholeTiles: Math.floor(totalCount * 0.8),
      cutTiles: Math.ceil(totalCount * 0.2),
      wastePercentage: 15, // Standard floor waste
      area: roomArea / 1000000 // Area in m²
    };
  }

  static calculatePolygonArea(points: Point2D[]): number {
    let area = 0;
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      area += points[i].x * points[j].y;
      area -= points[j].x * points[i].y;
    }
    return Math.abs(area / 2);
  }
}
