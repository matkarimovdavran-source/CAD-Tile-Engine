
/**
 * All dimensions are in Millimeters (mm)
 */

export interface Point2D {
  x: number;
  y: number;
}

export enum SegmentType {
  LINE = 'LINE',
  ARC = 'ARC'
}

export type TileOrientation = 'horizontal' | 'vertical';
export type TileAlignment = 'start' | 'center' | 'end';

export interface Node {
  id: string;
  point: Point2D;
}

export interface Opening {
  id: string;
  type: 'door' | 'window';
  width: number;
  height: number;
  distanceFromStart: number;
  sillHeight: number; // 0 for doors usually
}

export interface WallSegment {
  id: string;
  startNodeId: string;
  endNodeId: string;
  type: SegmentType;
  controlPoint?: Point2D;
  thickness: number;
  // 3D & Tile Props
  height?: number;
  tileColor?: string;
  individualTileConfig?: TileConfig;
  orientation?: TileOrientation;
  alignment?: TileAlignment;
  openings: Opening[];
}

export interface Room {
  id: string;
  wallIds: string[];
  isClosed: boolean;
}

export interface TileConfig {
  width: number;
  height: number;
  gap: number;
  thickness: number;
}

export interface FloorConfig {
  tileColor: string;
  tileConfig: TileConfig;
}

export interface TileResult {
  totalCount: number;
  wholeTiles: number;
  cutTiles: number;
  wastePercentage: number;
  area: number;
}

export const SNAP_RADIUS = 150;

export const TILE_COLORS = [
  { name: 'Vibrant Red', value: '#FF0000' },
  { name: 'Electric Blue', value: '#0000FF' },
  { name: 'Neon Green', value: '#00FF00' },
  { name: 'Bright Yellow', value: '#FFFF00' },
  { name: 'Sky Blue', value: '#00BFFF' },
  { name: 'Hot Pink', value: '#FF1493' },
  { name: 'Vivid Orange', value: '#FFA500' },
  { name: 'Deep Purple', value: '#9400D3' }
];

export const DEFAULT_TILE_CONFIG: TileConfig = { width: 600, height: 600, gap: 3, thickness: 10 };

export const DEFAULT_FLOOR_CONFIG: FloorConfig = {
  tileColor: '#E2E8F0',
  tileConfig: DEFAULT_TILE_CONFIG
};
