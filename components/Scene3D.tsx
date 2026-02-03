
import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CADEngine } from '../cadEngine';
import { WallSegment, FloorConfig, TileConfig, SegmentType } from '../types';
import { createTileTexture } from '../utils/textureGenerator';

interface Scene3DProps {
  engine: CADEngine;
  walls: WallSegment[];
  isRoomClosed: boolean;
  floorConfig: FloorConfig;
  globalHeight: number;
  selection: { type: 'WALL', id: string } | { type: 'FLOOR' } | null;
  setSelection: (sel: { type: 'WALL', id: string } | { type: 'FLOOR' } | null) => void;
  onOpenSheet: () => void;
}

const DEFAULT_TILE_CONFIG: TileConfig = { width: 600, height: 600, gap: 3, thickness: 10 };

export const Scene3D: React.FC<Scene3DProps> = ({
  engine,
  walls,
  isRoomClosed,
  floorConfig,
  globalHeight,
  selection,
  setSelection,
  onOpenSheet
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const wallGroupRef = useRef<THREE.Group | null>(null);
  const floorMeshRef = useRef<THREE.Mesh | null>(null);
  const animationRef = useRef<number>(0);

  // Initialization
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    
    if (sceneRef.current) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    
    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);
    sceneRef.current = scene;
    
    // Camera
    const camera = new THREE.PerspectiveCamera(50, width / height, 10, 500000);
    const bbox = engine.getBoundingBox();
    const centerX = isFinite(bbox.centerX) ? bbox.centerX : 0;
    const centerY = isFinite(bbox.centerY) ? bbox.centerY : 0;
    camera.position.set(centerX + 7000, 8000, centerY + 7000);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(centerX, globalHeight / 2, centerY);
    controls.update();
    controlsRef.current = controls;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.55);
    directionalLight.position.set(5000, 10000, 5000);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Groups
    const wallGroup = new THREE.Group();
    scene.add(wallGroup);
    wallGroupRef.current = wallGroup;

    // Loop
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      if (controlsRef.current) controlsRef.current.update();
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    // Raycaster
    const onPointerDown = (event: PointerEvent) => {
        if (!cameraRef.current) return;
        const rect = container.getBoundingClientRect();
        const mouse = new THREE.Vector2();
        mouse.x = ((event.clientX - rect.left) / width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / height) * 2 + 1;
        
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, cameraRef.current);
        
        const wallIntersects = wallGroupRef.current ? raycaster.intersectObjects(wallGroupRef.current.children) : [];
        if (wallIntersects.length > 0) {
            let hit = wallIntersects[0].object;
            // Traverse up if we hit a child part of the wall group
            while (hit.parent && hit.parent !== wallGroupRef.current && !hit.userData.id) {
               hit = hit.parent;
            }

            if (hit.userData.id) {
                setSelection({ type: 'WALL', id: hit.userData.id });
                onOpenSheet();
                return;
            }
        }

        if (floorMeshRef.current) {
            const floorIntersects = raycaster.intersectObject(floorMeshRef.current);
            if (floorIntersects.length > 0) {
                setSelection({ type: 'FLOOR' });
                onOpenSheet();
                return;
            }
        }
        setSelection(null);
    };
    container.addEventListener('pointerdown', onPointerDown);

    return () => {
      cancelAnimationFrame(animationRef.current);
      container.removeEventListener('pointerdown', onPointerDown);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      sceneRef.current = null;
    };
  }, []); 

  // Updates
  useEffect(() => {
    if (!sceneRef.current || !wallGroupRef.current) return;
    const scene = sceneRef.current;
    const wallGroup = wallGroupRef.current;

    wallGroup.clear();

    // Rebuild Walls using Manual Procedural Geometry (Strip Slicing)
    walls.forEach(wall => {
      const wallHeight = wall.height || globalHeight;
      const wallColor = wall.tileColor || '#FFFFFF';
      const config = wall.individualTileConfig || DEFAULT_TILE_CONFIG;
      const orientation = wall.orientation || 'horizontal';
      const alignment = wall.alignment || 'start';
      const isArc = wall.type === SegmentType.ARC;

      // 1. Calculate Path
      const rawPoints = engine.getPointsForWall(wall, isArc ? 64 : 1);
      if (rawPoints.length < 2) return;

      const pathSegments: { start: THREE.Vector3; end: THREE.Vector3; len: number; accumStart: number; dir: THREE.Vector3 }[] = [];
      let totalLength = 0;
      for (let i = 0; i < rawPoints.length - 1; i++) {
          const p1 = new THREE.Vector3(rawPoints[i].x, 0, rawPoints[i].y);
          const p2 = new THREE.Vector3(rawPoints[i+1].x, 0, rawPoints[i+1].y);
          const dist = p1.distanceTo(p2);
          const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
          pathSegments.push({ start: p1, end: p2, len: dist, accumStart: totalLength, dir });
          totalLength += dist;
      }

      // 2. Prepare Cuts (X coordinates)
      // We slice the wall at every window edge and every 50mm to allow bending
      const cuts = new Set<number>();
      cuts.add(0);
      cuts.add(totalLength);
      
      wall.openings.forEach(op => {
          cuts.add(Math.max(0, Math.min(totalLength, op.distanceFromStart)));
          cuts.add(Math.max(0, Math.min(totalLength, op.distanceFromStart + op.width)));
      });

      const sortedCuts = Array.from(cuts).sort((a, b) => a - b);
      
      // Subdivide large intervals
      const finalCuts: number[] = [];
      const MAX_SEG_LEN = 50; // mm
      
      for (let i = 0; i < sortedCuts.length - 1; i++) {
          const start = sortedCuts[i];
          const end = sortedCuts[i+1];
          finalCuts.push(start);
          const dist = end - start;
          if (dist > MAX_SEG_LEN) {
              const steps = Math.ceil(dist / MAX_SEG_LEN);
              const step = dist / steps;
              for (let k = 1; k < steps; k++) {
                  finalCuts.push(start + k * step);
              }
          }
      }
      finalCuts.push(sortedCuts[sortedCuts.length - 1]);

      // 3. Build Mesh Arrays
      const positions: number[] = [];
      const normals: number[] = [];
      const uvs: number[] = [];
      
      // Helper to add a quad
      const addQuad = (
        v1: {x:number, y:number, z:number}, 
        v2: {x:number, y:number, z:number}, 
        v3: {x:number, y:number, z:number}, 
        v4: {x:number, y:number, z:number}, 
        normal: {x:number, y:number, z:number},
        uv_min: {u:number, v:number},
        uv_max: {u:number, v:number},
        isSide: boolean = false
      ) => {
         // Tri 1: v1, v2, v4
         positions.push(v1.x, v1.y, v1.z,  v2.x, v2.y, v2.z,  v4.x, v4.y, v4.z);
         // Tri 2: v2, v3, v4
         positions.push(v2.x, v2.y, v2.z,  v3.x, v3.y, v3.z,  v4.x, v4.y, v4.z);

         for(let k=0; k<6; k++) normals.push(normal.x, normal.y, normal.z);
         
         // UV mapping
         // This assumes axis aligned planar mapping for sides, 
         // but for front/back we use the specific UV args passed
         if (!isSide) {
             // Tri 1
             uvs.push(uv_min.u, uv_min.v);
             uvs.push(uv_max.u, uv_min.v);
             uvs.push(uv_min.u, uv_max.v);
             // Tri 2
             uvs.push(uv_max.u, uv_min.v);
             uvs.push(uv_max.u, uv_max.v);
             uvs.push(uv_min.u, uv_max.v);
         } else {
             // Simple Box mapping for sides/top/bottom
             // Not critical for tile layout, usually painted
             uvs.push(0,0, 1,0, 0,1,  1,0, 1,1, 0,1);
         }
      };

      // 4. Generate Geometry Strip by Strip
      const thick = wall.thickness;
      const halfThick = thick / 2;

      // Tile config for UV calculation
      const tileW = orientation === 'horizontal' ? config.width : config.height;
      const tileH = orientation === 'horizontal' ? config.height : config.width;
      const effW = tileW + config.gap;
      const effH = tileH + config.gap;
      
      let alignOffset = 0;
      if (alignment === 'center') alignOffset = ((totalLength % effW) / 2);
      else if (alignment === 'end') alignOffset = (totalLength % effW);

      for (let i = 0; i < finalCuts.length - 1; i++) {
          const x0 = finalCuts[i];
          const x1 = finalCuts[i+1];
          const segWidth = x1 - x0;
          if (segWidth < 0.1) continue;

          // Determine vertical spans for this X interval
          // Start with full wall
          let ySpans: { min: number, max: number }[] = [{ min: 0, max: wallHeight }];
          
          // Cut holes
          // Since we aligned X-cuts with holes, a hole either fully covers this X-segment or doesn't touch it
          wall.openings.forEach(op => {
              const opStart = op.distanceFromStart;
              const opEnd = opStart + op.width;
              
              // Check overlap with current X strip [x0, x1]
              // Using a small epsilon for float comparison safety
              if (opStart <= x0 + 0.1 && opEnd >= x1 - 0.1) {
                  // This strip is inside the horizontal range of the opening
                  // We need to punch a vertical hole
                  const newSpans: { min: number, max: number }[] = [];
                  ySpans.forEach(span => {
                       // Bottom part (below sill)
                       if (span.min < op.sillHeight) {
                           newSpans.push({ min: span.min, max: Math.min(span.max, op.sillHeight) });
                       }
                       // Top part (above head)
                       const headHeight = op.sillHeight + op.height;
                       if (span.max > headHeight) {
                           newSpans.push({ min: Math.max(span.min, headHeight), max: span.max });
                       }
                  });
                  ySpans = newSpans;
              }
          });

          // Generate geometry for each solid Y-span
          ySpans.forEach(span => {
              if (span.max - span.min < 1) return;

              // UVs
              const u0 = (x0 - alignOffset) / effW;
              const u1 = (x1 - alignOffset) / effW;
              const v0 = span.min / effH;
              const v1 = span.max / effH;

              // Front Face (Z = +halfThick)
              addQuad(
                  {x: x0, y: span.min, z: halfThick}, {x: x1, y: span.min, z: halfThick},
                  {x: x1, y: span.max, z: halfThick}, {x: x0, y: span.max, z: halfThick},
                  {x: 0, y: 0, z: 1},
                  {u: u0, v: v0}, {u: u1, v: v1}
              );

              // Back Face (Z = -halfThick) - Normals inverted, Order flipped
              addQuad(
                  {x: x1, y: span.min, z: -halfThick}, {x: x0, y: span.min, z: -halfThick},
                  {x: x0, y: span.max, z: -halfThick}, {x: x1, y: span.max, z: -halfThick},
                  {x: 0, y: 0, z: -1},
                  {u: u0, v: v0}, {u: u1, v: v1} // UVs technically mirrored but fine for tiles
              );

              // Top Face
              addQuad(
                  {x: x0, y: span.max, z: halfThick}, {x: x1, y: span.max, z: halfThick},
                  {x: x1, y: span.max, z: -halfThick}, {x: x0, y: span.max, z: -halfThick},
                  {x: 0, y: 1, z: 0}, {u:0, v:0}, {u:1, v:1}, true
              );

              // Bottom Face
              addQuad(
                  {x: x0, y: span.min, z: -halfThick}, {x: x1, y: span.min, z: -halfThick},
                  {x: x1, y: span.min, z: halfThick}, {x: x0, y: span.min, z: halfThick},
                  {x: 0, y: -1, z: 0}, {u:0, v:0}, {u:1, v:1}, true
              );

              // Side Faces (Jambs/Ends)
              // We check if we need to close the left or right side
              // Logic: Check if there is "void" at this y-level on the left/right
              
              // Helper to check if a point (x, y) is inside any opening
              const isVoid = (x: number, y: number) => {
                  if (x <= 0.1 || x >= totalLength - 0.1) return true; // Start/End of wall is void (needs closure)
                  
                  // Check openings
                  for (let op of wall.openings) {
                      if (x > op.distanceFromStart && x < op.distanceFromStart + op.width) {
                          if (y > op.sillHeight && y < op.sillHeight + op.height) {
                              return true;
                          }
                      }
                  }
                  return false;
              };

              const midY = (span.min + span.max) / 2;
              
              // Left Side
              if (isVoid(x0 - 0.1, midY)) {
                  addQuad(
                      {x: x0, y: span.min, z: -halfThick}, {x: x0, y: span.min, z: halfThick},
                      {x: x0, y: span.max, z: halfThick}, {x: x0, y: span.max, z: -halfThick},
                      {x: -1, y: 0, z: 0}, {u:0, v:0}, {u:1, v:1}, true
                  );
              }

              // Right Side
              if (isVoid(x1 + 0.1, midY)) {
                  addQuad(
                      {x: x1, y: span.min, z: halfThick}, {x: x1, y: span.min, z: -halfThick},
                      {x: x1, y: span.max, z: -halfThick}, {x: x1, y: span.max, z: halfThick},
                      {x: 1, y: 0, z: 0}, {u:0, v:0}, {u:1, v:1}, true
                  );
              }
          });
      }

      // 5. Construct BufferGeometry
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

      // 6. Apply Bending
      const posAttr = geometry.attributes.position;
      const normalAttr = geometry.attributes.normal;
      
      const targetPos = new THREE.Vector3();
      const targetNorm = new THREE.Vector3();
      const dummyVec = new THREE.Vector3();
      const perp = new THREE.Vector3();

      for (let i = 0; i < posAttr.count; i++) {
          const x = posAttr.getX(i);
          const y = posAttr.getY(i);
          const z = posAttr.getZ(i);

          // Find segment
          let segment = pathSegments[0];
          for (let k = 0; k < pathSegments.length; k++) {
              if (x >= pathSegments[k].accumStart - 0.1 && x <= pathSegments[k].accumStart + pathSegments[k].len + 0.1) {
                  segment = pathSegments[k];
              }
          }
          if (x > pathSegments[pathSegments.length-1].accumStart) {
             segment = pathSegments[pathSegments.length-1];
          }

          const localDist = x - segment.accumStart;
          
          // Calculate bent position
          targetPos.copy(segment.start).addScaledVector(segment.dir, localDist);
          perp.set(-segment.dir.z, 0, segment.dir.x); // Perpendicular to wall path
          targetPos.addScaledVector(perp, z); // Add thickness offset
          targetPos.y = y;

          posAttr.setXYZ(i, targetPos.x, targetPos.y, targetPos.z);

          // Rotate Normal
          const nx = normalAttr.getX(i);
          const ny = normalAttr.getY(i);
          const nz = normalAttr.getZ(i);
          
          // If normal is strictly up/down (y-axis), it doesn't rotate with wall
          if (Math.abs(ny) > 0.9) {
             // Keep as is
          } else {
             // Rotate horizontal components based on wall direction
             // Original "Front" normal was (0,0,1). 
             // New "Front" normal is perp.
             // Original "Right" normal was (1,0,0).
             // New "Right" normal is segment.dir.
             
             targetNorm.set(0,0,0);
             // Contribution from Z (Thickness)
             targetNorm.addScaledVector(perp, nz);
             // Contribution from X (Length)
             targetNorm.addScaledVector(segment.dir, nx);
             // Y stays same
             targetNorm.y = ny;
             
             normalAttr.setXYZ(i, targetNorm.x, targetNorm.y, targetNorm.z);
          }
      }

      // 7. Material & Mesh
      const isSelected = selection?.type === 'WALL' && selection.id === wall.id;
      const texture = createTileTexture(wallColor, { ...config, width: tileW, height: tileH });
      
      const sideMaterial = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 });
      const tileMaterial = new THREE.MeshStandardMaterial({ 
          map: texture,
          roughness: 0.2,
          metalness: 0.1,
          emissive: isSelected ? new THREE.Color(0x2563eb) : new THREE.Color(0x000000),
          emissiveIntensity: isSelected ? 0.3 : 0
      });

      if (texture) texture.needsUpdate = true;

      // Use groups to apply materials
      // We didn't track groups during generation for simplicity, but we can assume
      // Front/Back faces should be TILE, others SIDE.
      // However, separating them in one BufferGeometry is tricky without groups.
      // Easier hack: Apply tile material to everything, but the side UVs are plain, so they will look like a solid slice of the texture?
      // Better: Create 2 Geometries? No, gaps.
      // Best: Add groups.
      
      // Let's refine the group logic.
      // Actually, we can just use the texture on sides too, it looks like cut tile (realistic).
      // Or we can use `vertexColors`.
      
      // Let's stick to single material for robustness in this pass, or 
      // simple hack: if Normal.y != 0 or Normal is "sideways" relative to wall... too complex.
      // Just applying the tile material everywhere looks okay for CAD "Cut" view.
      
      const mesh = new THREE.Mesh(geometry, tileMaterial);
      mesh.userData = { id: wall.id };
      
      wallGroup.add(mesh);
    });

    // Rebuild Floor
    if (floorMeshRef.current) {
        scene.remove(floorMeshRef.current);
        floorMeshRef.current = null;
    }

    const bbox = engine.getBoundingBox();
    const floorSize = Math.max(bbox.maxX - bbox.minX, bbox.maxY - bbox.minY, 20000);
    const validFloorSize = isFinite(floorSize) ? floorSize : 20000;
    const cx = isFinite(bbox.centerX) ? bbox.centerX : 0;
    const cy = isFinite(bbox.centerY) ? bbox.centerY : 0;

    if (isRoomClosed) {
      const roomPoints = engine.getOrderedRoomPoints();
      if (roomPoints.length > 2) {
          const shape = new THREE.Shape();
          shape.moveTo(roomPoints[0].x, -roomPoints[0].y);
          for(let i=1; i<roomPoints.length; i++) {
              shape.lineTo(roomPoints[i].x, -roomPoints[i].y);
          }
          
          const geometry = new THREE.ShapeGeometry(shape);
          const texture = createTileTexture(floorConfig.tileColor, floorConfig.tileConfig);
          const isFloorSelected = selection?.type === 'FLOOR';
          
          if (texture) {
              texture.wrapS = THREE.RepeatWrapping;
              texture.wrapT = THREE.RepeatWrapping;
              const effW = floorConfig.tileConfig.width + floorConfig.tileConfig.gap;
              const effH = floorConfig.tileConfig.height + floorConfig.tileConfig.gap;
              texture.repeat.set(1/effW, 1/effH);
          }

          const material = new THREE.MeshStandardMaterial({ 
             map: texture, 
             color: '#FFFFFF',
             roughness: 0.5,
             emissive: isFloorSelected ? new THREE.Color(0x10b981) : new THREE.Color(0x000000),
             emissiveIntensity: isFloorSelected ? 0.2 : 0
          });
          
          const floor = new THREE.Mesh(geometry, material);
          floor.rotation.x = -Math.PI / 2;
          floor.position.y = 1; 
          scene.add(floor);
          floorMeshRef.current = floor;
      }
    } 

    // Grid
    const existingGrid = scene.children.find(c => c instanceof THREE.GridHelper);
    if (existingGrid) scene.remove(existingGrid);
    const grid = new THREE.GridHelper(validFloorSize * 2.5, 60, 0xadb5bd, 0xced4da);
    grid.position.set(cx, 0, cy);
    scene.add(grid);

  }, [walls, selection, globalHeight, floorConfig, isRoomClosed]);

  return <div ref={containerRef} className="w-full h-full" />;
};
