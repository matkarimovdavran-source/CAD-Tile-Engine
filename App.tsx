
import React, { useState, useRef, useCallback, useMemo } from 'react';
import { CADEngine } from './cadEngine';
import { TileCalculator } from './tileCalculator';
import { WallSegment, Node, TILE_COLORS, FloorConfig, DEFAULT_FLOOR_CONFIG, DEFAULT_TILE_CONFIG } from './types';
import { Blueprint2D } from './components/Blueprint2D';
import { Scene3D } from './components/Scene3D';
import { EstimateModal } from './components/EstimateModal';
import { BottomSheet } from './components/BottomSheet';
import { LanguageProvider, useLanguage, Language } from './utils/LanguageContext';

type Selection = { type: 'WALL', id: string } | { type: 'FLOOR' } | null;

const AppContent: React.FC = () => {
  const engineRef = useRef(new CADEngine());
  const { t, language, setLanguage } = useLanguage();

  const [viewMode, setViewMode] = useState<'2D' | '3D'>('2D');
  const [nodes, setNodes] = useState<Node[]>([]);
  const [walls, setWalls] = useState<WallSegment[]>([]);
  const [isRoomClosed, setIsRoomClosed] = useState(false);
  const [floorConfig, setFloorConfig] = useState<FloorConfig>(DEFAULT_FLOOR_CONFIG);
  
  const [selection, setSelection] = useState<Selection>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [showEstimate, setShowEstimate] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [globalHeight, setGlobalHeight] = useState(2700);

  const updateState = useCallback(() => {
    const state = engineRef.current.getState();
    setNodes(state.nodes);
    setWalls(state.walls);
    setIsRoomClosed(state.isClosed);
  }, []);

  // Calculations for Estimate
  const estimateData = useMemo(() => {
    let totalArea = 0;
    const wallItems = walls.map(w => {
        const len = engineRef.current.getWallLength(w);
        const h = w.height || globalHeight;
        const area = (len * h) / 1000000; // to m2
        totalArea += area;
        const tileRes = TileCalculator.calculateWallTiles(len, h, w.individualTileConfig || DEFAULT_TILE_CONFIG);
        const tileName = TILE_COLORS.find(c => c.value === w.tileColor)?.name || 'Custom';
        return { ...w, area, tileRes, tileName };
    });

    let floorItem = null;
    if (isRoomClosed) {
        const points = engineRef.current.getOrderedRoomPoints();
        const areaMM2 = TileCalculator.calculatePolygonArea(points);
        const area = areaMM2 / 1000000; // to m2
        totalArea += area;
        const tileRes = TileCalculator.calculateFloorTiles(points, floorConfig.tileConfig);
        const tileName = TILE_COLORS.find(c => c.value === floorConfig.tileColor)?.name || 'Custom';
        floorItem = { area, tileRes, tileName, config: floorConfig };
    }

    return { totalArea, wallItems, floorItem };
  }, [walls, floorConfig, isRoomClosed, globalHeight]);

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none touch-none overflow-hidden">
      <header className="bg-white/80 backdrop-blur-md border-b px-5 py-4 flex justify-between items-center shadow-sm z-50">
        <div className="flex items-center gap-4">
            <button 
                onClick={() => setViewMode(viewMode === '2D' ? '3D' : '2D')}
                className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md active:scale-90 ${viewMode === '3D' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200'}`}
            >
                {viewMode === '2D' ? t('render3d') : t('blueprint2d')}
            </button>
            <div className="flex flex-col">
                <h1 className="text-sm font-black text-slate-900 tracking-tighter leading-none">CERAMIC CAD</h1>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{viewMode} {t('mode')}</p>
            </div>
        </div>
        <div className="flex gap-2">
            <div className="relative">
                <button 
                  onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                  className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </button>
                {isSettingsOpen && (
                    <div className="absolute top-full right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 min-w-[140px] z-[100] flex flex-col gap-1">
                        <button onClick={() => { setLanguage('en'); setIsSettingsOpen(false); }} className={`p-2 rounded-xl flex items-center gap-3 hover:bg-slate-50 transition-colors ${language === 'en' ? 'bg-blue-50' : ''}`}>
                            <span className="text-xl">🇺🇸</span> <span className="text-xs font-bold text-slate-700">English</span>
                        </button>
                        <button onClick={() => { setLanguage('ru'); setIsSettingsOpen(false); }} className={`p-2 rounded-xl flex items-center gap-3 hover:bg-slate-50 transition-colors ${language === 'ru' ? 'bg-blue-50' : ''}`}>
                            <span className="text-xl">🇷🇺</span> <span className="text-xs font-bold text-slate-700">Русский</span>
                        </button>
                        <button onClick={() => { setLanguage('uz'); setIsSettingsOpen(false); }} className={`p-2 rounded-xl flex items-center gap-3 hover:bg-slate-50 transition-colors ${language === 'uz' ? 'bg-blue-50' : ''}`}>
                            <span className="text-xl">🇺🇿</span> <span className="text-xs font-bold text-slate-700">O'zbek</span>
                        </button>
                    </div>
                )}
            </div>
            <button 
              onClick={() => { engineRef.current = new CADEngine(); updateState(); setSelection(null); }}
              className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 rounded-xl"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
        </div>
      </header>

      <div className="flex-1 relative overflow-hidden bg-slate-100">
        
        {/* Viewport Container */}
        <div className={`w-full h-full absolute inset-0 transition-opacity duration-500 ${viewMode === '2D' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
           <Blueprint2D 
              engine={engineRef.current}
              nodes={nodes}
              walls={walls}
              isRoomClosed={isRoomClosed}
              selection={selection}
              onUpdate={updateState}
              setSelection={setSelection}
           />
        </div>
        
        <div className={`w-full h-full absolute inset-0 transition-opacity duration-500 ${viewMode === '3D' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
           <Scene3D 
              engine={engineRef.current}
              walls={walls}
              isRoomClosed={isRoomClosed}
              floorConfig={floorConfig}
              globalHeight={globalHeight}
              selection={selection}
              setSelection={setSelection}
              onOpenSheet={() => setIsSheetOpen(true)}
           />
        </div>

        {/* Floating Controls (Global Height) */}
        <div className="absolute top-6 left-6 right-6 flex flex-col gap-4 pointer-events-none z-40">
           <div className="bg-white/90 backdrop-blur-xl p-4 rounded-3xl shadow-xl border border-white pointer-events-auto max-w-[200px]">
              <label className="text-[9px] font-black text-slate-500 uppercase block mb-3 tracking-widest">{t('globalHeight')}</label>
              <div className="flex items-center gap-3">
                 <input 
                    type="range" min="1000" max="10000" step="100" 
                    value={globalHeight} 
                    onChange={(e) => {
                        const h = Number(e.target.value);
                        setGlobalHeight(h);
                        engineRef.current.setWallHeight(h);
                        updateState();
                    }}
                    className="flex-1 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-blue-600"
                 />
                 <span className="text-xs font-black text-slate-800 min-w-[50px]">{globalHeight}</span>
              </div>
           </div>
        </div>
      </div>

      <BottomSheet 
        isOpen={isSheetOpen}
        setIsOpen={setIsSheetOpen}
        selection={selection}
        setSelection={setSelection}
        walls={walls}
        isRoomClosed={isRoomClosed}
        floorConfig={floorConfig}
        setFloorConfig={setFloorConfig}
        engine={engineRef.current}
        onUpdate={updateState}
        estimateData={estimateData}
        onShowEstimate={() => setShowEstimate(true)}
      />
      
      <EstimateModal 
        isOpen={showEstimate}
        onClose={() => setShowEstimate(false)}
        data={estimateData}
      />

      <div className="h-14 bg-white border-t border-slate-100 flex items-center justify-center gap-14 z-[100]">
         <div className="w-5 h-5 border-2 border-slate-200 rounded-md"></div>
         <div className="w-16 h-1.5 bg-slate-100 rounded-full"></div>
         <div className="w-5 h-5 border-2 border-slate-200 rounded-full"></div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
};

export default App;
