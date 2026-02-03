
import React, { useRef, useEffect, useState } from 'react';
import { CADEngine } from '../cadEngine';
import { Point2D, Node, WallSegment, FloorConfig, SegmentType } from '../types';

const GRID_SIZE = 500;

interface Blueprint2DProps {
  engine: CADEngine;
  nodes: Node[];
  walls: WallSegment[];
  isRoomClosed: boolean;
  selection: { type: 'WALL', id: string } | { type: 'FLOOR' } | null;
  onUpdate: () => void;
  setSelection: (sel: { type: 'WALL', id: string } | { type: 'FLOOR' } | null) => void;
}

export const Blueprint2D: React.FC<Blueprint2DProps> = ({
  engine,
  nodes,
  walls,
  isRoomClosed,
  selection,
  onUpdate,
  setSelection
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePos, setMousePos] = useState<Point2D>({ x: 0, y: 0 });
  const [drawingStart, setDrawingStart] = useState<Point2D | null>(null);
  const [zoom, setZoom] = useState(0.08);
  const [offset, setOffset] = useState<Point2D>({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  const getCanvasPoint = (e: any): Point2D => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = (e.clientX !== undefined) ? e.clientX : (e.touches && e.touches[0].clientX);
    const clientY = (e.clientY !== undefined) ? e.clientY : (e.touches && e.touches[0].clientY);
    return { 
      x: (clientX - rect.left - offset.x) / zoom, 
      y: (clientY - rect.top - offset.y) / zoom 
    };
  };

  const snapToGrid = (p: Point2D): Point2D => {
    const nearby = engine.findNearbyNode(p);
    if (nearby) return nearby.point;
    return {
      x: Math.round(p.x / GRID_SIZE) * GRID_SIZE,
      y: Math.round(p.y / GRID_SIZE) * GRID_SIZE
    };
  };

  const handleStart = (e: any) => {
    const point = snapToGrid(getCanvasPoint(e));
    setDrawingStart(point);
    setSelection(null);
  };

  const handleMove = (e: any) => {
    const point = getCanvasPoint(e);
    setMousePos(point);
  };

  const handleEnd = (e: any) => {
    if (drawingStart) {
      const point = snapToGrid(getCanvasPoint(e));
      if (Math.abs(point.x - drawingStart.x) > 10 || Math.abs(point.y - drawingStart.y) > 10) {
        engine.addWall(drawingStart, point);
        onUpdate();
      }
    }
    setDrawingStart(null);
  };

  const handleWheel = (e: React.WheelEvent) => {
    const delta = -e.deltaY;
    const zoomFactor = 1.1;
    const newZoom = delta > 0 ? zoom * zoomFactor : zoom / zoomFactor;
    setZoom(Math.max(0.01, Math.min(newZoom, 0.5)));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.scale(zoom, zoom);

    // Grid
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1 / zoom;
    const gl = 50000;
    for (let x = -gl; x < gl; x += GRID_SIZE) { ctx.beginPath(); ctx.moveTo(x, -gl); ctx.lineTo(x, gl); ctx.stroke(); }
    for (let y = -gl; y < gl; y += GRID_SIZE) { ctx.beginPath(); ctx.moveTo(-gl, y); ctx.lineTo(gl, y); ctx.stroke(); }

    // Floor Area
    if (isRoomClosed) {
        const roomPoints = engine.getOrderedRoomPoints();
        if (roomPoints.length > 2) {
            ctx.beginPath();
            ctx.moveTo(roomPoints[0].x, roomPoints[0].y);
            roomPoints.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
            ctx.closePath();
            ctx.fillStyle = selection?.type === 'FLOOR' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(16, 185, 129, 0.1)';
            ctx.fill();
        }
    }

    // Walls
    walls.forEach(wall => {
      const isSelected = selection?.type === 'WALL' && selection.id === wall.id;
      const points = engine.getPointsForWall(wall);
      if (points.length < 2) return;

      // Draw Wall Line
      ctx.beginPath();
      ctx.lineWidth = (isSelected ? 300 : 180);
      ctx.strokeStyle = isSelected ? '#3b82f6' : (isRoomClosed ? '#10b981' : '#334155');
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.moveTo(points[0].x, points[0].y);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.stroke();

      // Highlight selection halo
      if (isSelected) {
        ctx.save();
        ctx.globalAlpha = 0.2; ctx.lineWidth = 600; ctx.stroke();
        ctx.restore();
      }

      // Draw Openings (Windows/Doors) - Works for both LINE and ARC
      if (wall.openings.length > 0) {
        wall.openings.forEach(op => {
            const targetDist = op.distanceFromStart + op.width / 2;
            
            // Find point on polyline corresponding to the center of the opening
            let currentDist = 0;
            let cx = points[0].x;
            let cy = points[0].y;
            let angle = 0;
            let found = false;

            for (let i = 0; i < points.length - 1; i++) {
                const p1 = points[i];
                const p2 = points[i+1];
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const segLen = Math.sqrt(dx*dx + dy*dy);
                
                if (currentDist + segLen >= targetDist) {
                    const ratio = (targetDist - currentDist) / segLen;
                    cx = p1.x + dx * ratio;
                    cy = p1.y + dy * ratio;
                    angle = Math.atan2(dy, dx);
                    found = true;
                    break;
                }
                currentDist += segLen;
            }
            // fallback if at end (or slight floating point overshot)
            if (!found && points.length > 1) {
                 const last = points[points.length-1];
                 const prev = points[points.length-2];
                 cx = last.x;
                 cy = last.y;
                 angle = Math.atan2(last.y - prev.y, last.x - prev.x);
            }

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle);
            
            // Draw opening box
            ctx.fillStyle = '#ffffff'; // White clears the wall color
            ctx.fillRect(-op.width/2, -100, op.width, 200); // Thicker than wall to clear it

            // Draw symbol based on type
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 10;
            
            if (op.type === 'window') {
                // Window: Double line
                ctx.strokeRect(-op.width/2, -20, op.width, 40);
            } else {
                // Door: Open rect
                ctx.beginPath();
                ctx.moveTo(-op.width/2, -90);
                ctx.lineTo(-op.width/2, 90);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(op.width/2, -90);
                ctx.lineTo(op.width/2, 90);
                ctx.stroke();
                // Swing arc (simplified as diagonal)
                ctx.beginPath();
                ctx.moveTo(-op.width/2, 90);
                ctx.lineTo(op.width/2, -50);
                ctx.stroke();
            }

            ctx.restore();
        });
      }
    });

    // Drawing Line
    if (drawingStart) {
      const snappedMouse = snapToGrid(mousePos);
      ctx.beginPath(); ctx.strokeStyle = '#94a3b8'; ctx.setLineDash([10 / zoom, 10 / zoom]);
      ctx.moveTo(drawingStart.x, drawingStart.y); ctx.lineTo(snappedMouse.x, snappedMouse.y);
      ctx.stroke(); ctx.setLineDash([]);

      const dist = Math.sqrt(Math.pow(snappedMouse.x - drawingStart.x, 2) + Math.pow(snappedMouse.y - drawingStart.y, 2));
      const midX = (drawingStart.x + snappedMouse.x) / 2;
      const midY = (drawingStart.y + snappedMouse.y) / 2;
      
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.font = `bold ${24 / zoom}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(dist)} mm`, midX, midY - (30 / zoom));
      ctx.restore();
    }

    // Nodes
    nodes.forEach(node => {
      ctx.beginPath(); ctx.fillStyle = '#ef4444';
      ctx.arc(node.point.x, node.point.y, 10 / zoom, 0, Math.PI * 2); ctx.fill();
    });
    
    ctx.restore();
  }, [nodes, walls, mousePos, drawingStart, selection, isRoomClosed, zoom, offset]);

  return (
    <div className="w-full h-full" onWheel={handleWheel}>
        <canvas
            ref={canvasRef}
            onMouseDown={handleStart} onMouseMove={handleMove} onMouseUp={handleEnd}
            onTouchStart={handleStart} onTouchMove={handleMove} onTouchEnd={handleEnd}
            className="w-full h-full block"
        />
        {/* Reset View Button overlay */}
        <button 
          onClick={() => setOffset({ x: window.innerWidth/2, y: window.innerHeight/2 })}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-white/80 rounded-full shadow text-slate-500"
        >
           <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
        </button>
    </div>
  );
};
