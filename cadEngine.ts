
import { Point2D, Node, WallSegment, SegmentType, SNAP_RADIUS, TileOrientation, TileAlignment, Opening } from './types';

export class CADEngine {
  private nodes: Node[] = [];
  private walls: WallSegment[] = [];

  constructor() {}

  addNode(point: Point2D): Node {
    const existing = this.findNearbyNode(point);
    if (existing) return existing;

    const newNode: Node = {
      id: crypto.randomUUID(),
      point: { ...point }
    };
    this.nodes.push(newNode);
    return newNode;
  }

  findNearbyNode(point: Point2D): Node | null {
    return this.nodes.find(n => this.dist(n.point, point) < SNAP_RADIUS) || null;
  }

  addWall(start: Point2D, end: Point2D, type: SegmentType = SegmentType.LINE): WallSegment {
    const sNode = this.addNode(start);
    const eNode = this.addNode(end);

    if (sNode.id === eNode.id) {
        throw new Error("Wall cannot have zero length");
    }

    const wall: WallSegment = {
      id: crypto.randomUUID(),
      startNodeId: sNode.id,
      endNodeId: eNode.id,
      type,
      thickness: 150,
      tileColor: '#FFFFFF',
      height: 2700,
      orientation: 'horizontal',
      alignment: 'start',
      openings: []
    };

    this.walls.push(wall);
    return wall;
  }

  updateWallTile(id: string, color: string, config?: any, orientation?: TileOrientation, alignment?: TileAlignment) {
    const wall = this.walls.find(w => w.id === id);
    if (wall) {
      wall.tileColor = color;
      if (config) wall.individualTileConfig = config;
      if (orientation) wall.orientation = orientation;
      if (alignment) wall.alignment = alignment;
    }
  }

  // --- Opening Management ---

  addOpening(wallId: string, type: 'door' | 'window') {
    const wall = this.walls.find(w => w.id === wallId);
    if (!wall) return;

    const wallLength = this.getWallLength(wall);
    
    // Defaults
    const width = type === 'door' ? 900 : 1200;
    const height = type === 'door' ? 2100 : 1400;
    const sill = type === 'door' ? 0 : 900;
    
    // Try to place it in the middle or offset if occupied
    let dist = (wallLength / 2) - (width / 2);
    if (wall.openings.length > 0) {
        // Simple offset logic for demo
        dist = Math.min(wallLength - width - 100, 500);
    }

    const opening: Opening = {
        id: crypto.randomUUID(),
        type,
        width,
        height,
        distanceFromStart: Math.max(0, dist),
        sillHeight: sill
    };
    wall.openings.push(opening);
  }

  updateOpening(wallId: string, openingId: string, updates: Partial<Opening>) {
    const wall = this.walls.find(w => w.id === wallId);
    if (!wall) return;
    
    const idx = wall.openings.findIndex(o => o.id === openingId);
    if (idx !== -1) {
        wall.openings[idx] = { ...wall.openings[idx], ...updates };
        
        // Basic clamp to prevent going out of wall
        const wLen = this.getWallLength(wall);
        const o = wall.openings[idx];
        if (o.distanceFromStart < 0) o.distanceFromStart = 0;
        if (o.distanceFromStart + o.width > wLen) o.distanceFromStart = wLen - o.width;
    }
  }

  deleteOpening(wallId: string, openingId: string) {
    const wall = this.walls.find(w => w.id === wallId);
    if (!wall) return;
    wall.openings = wall.openings.filter(o => o.id !== openingId);
  }

  // --------------------------

  setWallHeight(height: number) {
    this.walls.forEach(w => w.height = height);
  }

  deleteWall(wallId: string) {
    this.walls = this.walls.filter(w => w.id !== wallId);
    this.cleanupNodes();
  }

  private cleanupNodes() {
    const activeNodeIds = new Set<string>();
    this.walls.forEach(w => {
      activeNodeIds.add(w.startNodeId);
      activeNodeIds.add(w.endNodeId);
    });
    this.nodes = this.nodes.filter(n => activeNodeIds.has(n.id));
  }

  setWallCurvature(wallId: string, offset: number) {
    const wall = this.walls.find(w => w.id === wallId);
    if (!wall) return;

    const sNode = this.nodes.find(n => n.id === wall.startNodeId);
    const eNode = this.nodes.find(n => n.id === wall.endNodeId);
    if (!sNode || !eNode) return;
    
    const s = sNode.point;
    const e = eNode.point;

    if (Math.abs(offset) < 20) {
      wall.type = SegmentType.LINE;
      wall.controlPoint = undefined;
      return;
    }

    wall.type = SegmentType.ARC;
    const dx = e.x - s.x;
    const dy = e.y - s.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const nx = -dy / len;
    const ny = dx / len;
    const midX = (s.x + e.x) / 2;
    const midY = (s.y + e.y) / 2;
    wall.controlPoint = { x: midX + nx * offset, y: midY + ny * offset };
  }

  isRoomClosed(): boolean {
    if (this.walls.length < 3) return false;
    const degreeMap = new Map<string, number>();
    this.walls.forEach(w => {
      degreeMap.set(w.startNodeId, (degreeMap.get(w.startNodeId) || 0) + 1);
      degreeMap.set(w.endNodeId, (degreeMap.get(w.endNodeId) || 0) + 1);
    });
    return Array.from(degreeMap.values()).every(d => d >= 2);
  }

  getBoundingBox() {
    if (this.nodes.length === 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0, centerX: 0, centerY: 0 };
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    this.nodes.forEach(n => {
      minX = Math.min(minX, n.point.x);
      maxX = Math.max(maxX, n.point.x);
      minY = Math.min(minY, n.point.y);
      maxY = Math.max(maxY, n.point.y);
    });
    return { minX, maxX, minY, maxY, centerX: (minX + maxX) / 2, centerY: (minY + maxY) / 2 };
  }

  private dist(p1: Point2D, p2: Point2D): number {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
  }

  getPointsForWall(wall: WallSegment, steps: number = 30): Point2D[] {
    const startNode = this.nodes.find(n => n.id === wall.startNodeId);
    const endNode = this.nodes.find(n => n.id === wall.endNodeId);
    if (!startNode || !endNode) return [];
    
    const start = startNode.point;
    const end = endNode.point;
    
    if (wall.type === SegmentType.LINE || !wall.controlPoint) return [start, end];
    const points: Point2D[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.pow(1 - t, 2) * start.x + 2 * (1 - t) * t * wall.controlPoint.x + Math.pow(t, 2) * end.x;
      const y = Math.pow(1 - t, 2) * start.y + 2 * (1 - t) * t * wall.controlPoint.y + Math.pow(t, 2) * end.y;
      points.push({ x, y });
    }
    return points;
  }

  getWallLength(wall: WallSegment): number {
    const points = this.getPointsForWall(wall);
    let length = 0;
    for (let i = 0; i < points.length - 1; i++) length += this.dist(points[i], points[i + 1]);
    return length;
  }

  /**
   * Returns ordered points of the room for floor polygon.
   * Traverses the graph to find the closed loop.
   */
  getOrderedRoomPoints(): Point2D[] {
    if (!this.isRoomClosed() || this.walls.length === 0) return [];
    
    // Create adjacency map for traversal
    // NodeId -> Array of { wall, otherNodeId }
    const adj = new Map<string, { wall: WallSegment, other: string }[]>();
    
    this.walls.forEach(w => {
        if (!adj.has(w.startNodeId)) adj.set(w.startNodeId, []);
        if (!adj.has(w.endNodeId)) adj.set(w.endNodeId, []);
        adj.get(w.startNodeId)!.push({ wall: w, other: w.endNodeId });
        adj.get(w.endNodeId)!.push({ wall: w, other: w.startNodeId });
    });

    // Start traversal
    const points: Point2D[] = [];
    const visitedWalls = new Set<string>();
    
    // Pick a starting wall (any wall in a closed room is part of the loop)
    let currentWall = this.walls[0];
    let currentNodeId = currentWall.startNodeId; // Start from start
    let targetNodeId = currentWall.endNodeId;

    // Add first wall points
    let wallPoints = this.getPointsForWall(currentWall);
    points.push(...wallPoints); // Add all points including start and end
    visitedWalls.add(currentWall.id);

    // We just added points from Start -> End. Current logical position is at 'targetNodeId'.
    let ptrNodeId = targetNodeId;

    // Max iterations to prevent infinite loops in malformed graphs
    let sanity = 0;
    const maxIters = this.walls.length * 2;

    while (visitedWalls.size < this.walls.length && sanity < maxIters) {
        sanity++;
        const neighbors = adj.get(ptrNodeId);
        if (!neighbors) break;

        // Find unvisited neighbor wall
        const next = neighbors.find(n => !visitedWalls.has(n.wall.id));
        if (!next) break; // Loop closed or dead end

        const nextWall = next.wall;
        wallPoints = this.getPointsForWall(nextWall);

        // If the next wall starts at our current ptr, add points as is (skip first to avoid duplicate)
        if (nextWall.startNodeId === ptrNodeId) {
             points.push(...wallPoints.slice(1));
             ptrNodeId = nextWall.endNodeId;
        } else {
             // Wall is reversed relative to our traversal
             points.push(...wallPoints.reverse().slice(1));
             ptrNodeId = nextWall.startNodeId;
        }
        visitedWalls.add(nextWall.id);
    }
    
    return points;
  }

  getState() {
    return {
      nodes: [...this.nodes],
      walls: [...this.walls],
      isClosed: this.isRoomClosed()
    };
  }
}
