
import React, { useMemo } from 'react';
import { WallSegment, FloorConfig, TILE_COLORS, TileConfig, DEFAULT_TILE_CONFIG, SegmentType } from '../types';
import { CADEngine } from '../cadEngine';
import { useLanguage } from '../utils/LanguageContext';

interface BottomSheetProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  selection: { type: 'WALL', id: string } | { type: 'FLOOR' } | null;
  setSelection: (sel: any) => void;
  walls: WallSegment[];
  isRoomClosed: boolean;
  floorConfig: FloorConfig;
  setFloorConfig: (config: FloorConfig) => void;
  engine: CADEngine;
  onUpdate: () => void;
  estimateData: any;
  onShowEstimate: () => void;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  setIsOpen,
  selection,
  setSelection,
  walls,
  isRoomClosed,
  floorConfig,
  setFloorConfig,
  engine,
  onUpdate,
  estimateData,
  onShowEstimate
}) => {
  const { t } = useLanguage();
  const activeWall = useMemo(() => selection?.type === 'WALL' ? walls.find(w => w.id === selection.id) : null, [walls, selection]);
  const activeTileConfig = activeWall?.individualTileConfig || DEFAULT_TILE_CONFIG;
  const floorStats = estimateData?.floorItem?.tileRes;

  return (
    <div 
      className={`bottom-sheet absolute inset-x-0 bottom-0 bg-white/95 backdrop-blur-2xl rounded-t-[3.5rem] shadow-[0_-30px_60px_rgba(0,0,0,0.15)] z-[60] flex flex-col border-t border-slate-100 transition-transform duration-500 ease-out ${isOpen ? 'translate-y-0' : 'translate-y-[calc(100%-120px)]'}`}
      style={{ height: '70%' }}
    >
      <div className="h-14 w-full flex items-center justify-center cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <div className="w-16 h-1.5 bg-slate-200 rounded-full"></div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24">
        {selection?.type === 'WALL' && activeWall ? (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
             {/* WALL EDITOR UI */}
             <div className="flex justify-between items-center mb-10">
               <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">{t('wallSurface')}</h3>
                  <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mt-1">{t('editingId')} {activeWall.id.slice(0, 4)}</p>
               </div>
               <button onClick={() => { engine.deleteWall(activeWall.id); setSelection(null); onUpdate(); }} className="w-14 h-14 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center border border-red-100 active:scale-90 transition-transform">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
               </button>
             </div>
             
             {/* Openings Section - AVAILABLE FOR ALL WALLS */}
             <section className="mb-10">
                <div className="flex justify-between items-center mb-5">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">{t('openings')}</h4>
                   <div className="flex gap-2">
                       <button onClick={() => { engine.addOpening(activeWall.id, 'window'); onUpdate(); }} className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors">{t('addWindow')}</button>
                       <button onClick={() => { engine.addOpening(activeWall.id, 'door'); onUpdate(); }} className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors">{t('addDoor')}</button>
                   </div>
                </div>
                <div className="space-y-3">
                    {activeWall.openings.map(op => (
                        <div key={op.id} className="bg-slate-50 p-4 rounded-[2rem] border border-slate-100 flex flex-col gap-3">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${op.type === 'door' ? 'bg-emerald-500' : 'bg-blue-500'}`}></span>
                                    <span className="font-bold text-slate-700 text-sm uppercase">{op.type === 'door' ? t('door') : t('window')}</span>
                                </div>
                                <button onClick={() => { engine.deleteOpening(activeWall.id, op.id); onUpdate(); }} className="w-8 h-8 flex items-center justify-center bg-white rounded-full text-red-400 hover:text-red-500 shadow-sm">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                                <div>
                                    <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">{t('dist')}</label>
                                    <input type="number" value={Math.round(op.distanceFromStart)} onChange={(e) => { engine.updateOpening(activeWall.id, op.id, { distanceFromStart: Number(e.target.value) }); onUpdate(); }} className="w-full bg-white rounded-lg px-2 py-1 text-xs font-black text-slate-800" />
                                </div>
                                <div>
                                    <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">{t('width')}</label>
                                    <input type="number" value={op.width} onChange={(e) => { engine.updateOpening(activeWall.id, op.id, { width: Number(e.target.value) }); onUpdate(); }} className="w-full bg-white rounded-lg px-2 py-1 text-xs font-black text-slate-800" />
                                </div>
                                <div>
                                    <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">{t('height')}</label>
                                    <input type="number" value={op.height} onChange={(e) => { engine.updateOpening(activeWall.id, op.id, { height: Number(e.target.value) }); onUpdate(); }} className="w-full bg-white rounded-lg px-2 py-1 text-xs font-black text-slate-800" />
                                </div>
                                <div>
                                    <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">{t('sill')}</label>
                                    <input type="number" value={op.sillHeight} onChange={(e) => { engine.updateOpening(activeWall.id, op.id, { sillHeight: Number(e.target.value) }); onUpdate(); }} className="w-full bg-white rounded-lg px-2 py-1 text-xs font-black text-slate-800" />
                                </div>
                            </div>
                        </div>
                    ))}
                    {activeWall.openings.length === 0 && (
                        <div className="text-center p-6 text-slate-400 text-xs italic bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                            No openings created yet
                        </div>
                    )}
                </div>
             </section>

             <section className="mb-10">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-5 ml-1">{t('tileColor')}</h4>
                <div className="grid grid-cols-4 gap-4">
                  {TILE_COLORS.map(c => (
                      <button key={c.name} onClick={() => { engine.updateWallTile(activeWall.id, c.value); onUpdate(); }} className={`aspect-square rounded-3xl border-[6px] transition-all active:scale-95 ${activeWall.tileColor === c.value ? 'border-blue-600 shadow-xl shadow-blue-100 scale-105' : 'border-slate-50'}`} style={{ backgroundColor: c.value }} />
                  ))}
                </div>
             </section>
             <section className="mb-10">
                <div className="flex justify-between items-center mb-5">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">{t('dimensions')}</h4>
                  <div className="flex gap-2">
                     <button onClick={() => { engine.updateWallTile(activeWall.id, activeWall.tileColor!, activeTileConfig, 'horizontal'); onUpdate(); }} className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${activeWall.orientation === 'horizontal' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{t('horiz')}</button>
                     <button onClick={() => { engine.updateWallTile(activeWall.id, activeWall.tileColor!, activeTileConfig, 'vertical'); onUpdate(); }} className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${activeWall.orientation === 'vertical' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{t('vert')}</button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                   <div className="bg-slate-50 p-4 rounded-[2rem] border border-slate-100">
                      <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">{t('width')} (mm)</label>
                      <input type="number" value={activeTileConfig.width} className="bg-transparent border-none text-base font-black outline-none w-full text-slate-800" onChange={(e) => { engine.updateWallTile(activeWall.id, activeWall.tileColor!, {...activeTileConfig, width: Number(e.target.value)}); onUpdate(); }} />
                   </div>
                   <div className="bg-slate-50 p-4 rounded-[2rem] border border-slate-100">
                      <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">{t('height')} (mm)</label>
                      <input type="number" value={activeTileConfig.height} className="bg-transparent border-none text-base font-black outline-none w-full text-slate-800" onChange={(e) => { engine.updateWallTile(activeWall.id, activeWall.tileColor!, {...activeTileConfig, height: Number(e.target.value)}); onUpdate(); }} />
                   </div>
                   <div className="bg-slate-50 p-4 rounded-[2rem] border border-blue-100">
                      <label className="text-[9px] font-black text-blue-500 uppercase mb-1 block">{t('gap')} (mm)</label>
                      <input type="number" value={activeTileConfig.gap} className="bg-transparent border-none text-base font-black outline-none w-full text-blue-600 font-bold" onChange={(e) => { engine.updateWallTile(activeWall.id, activeWall.tileColor!, {...activeTileConfig, gap: Number(e.target.value)}); onUpdate(); }} />
                   </div>
                </div>
                <div className="mt-6 flex flex-col gap-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">{t('pattern')}</h4>
                  <div className="grid grid-cols-3 gap-3">
                     <button onClick={() => { engine.updateWallTile(activeWall.id, activeWall.tileColor!, activeTileConfig, activeWall.orientation, 'start'); onUpdate(); }} className={`py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest border transition-all ${activeWall.alignment === 'start' ? 'bg-slate-900 text-white border-slate-900 shadow-xl' : 'bg-white text-slate-400 border-slate-100'}`}>{t('alignLeft')}</button>
                     <button onClick={() => { engine.updateWallTile(activeWall.id, activeWall.tileColor!, activeTileConfig, activeWall.orientation, 'center'); onUpdate(); }} className={`py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest border transition-all ${activeWall.alignment === 'center' ? 'bg-slate-900 text-white border-slate-900 shadow-xl' : 'bg-white text-slate-400 border-slate-100'}`}>{t('center')}</button>
                     <button onClick={() => { engine.updateWallTile(activeWall.id, activeWall.tileColor!, activeTileConfig, activeWall.orientation, 'end'); onUpdate(); }} className={`py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest border transition-all ${activeWall.alignment === 'end' ? 'bg-slate-900 text-white border-slate-900 shadow-xl' : 'bg-white text-slate-400 border-slate-100'}`}>{t('alignRight')}</button>
                  </div>
                </div>
             </section>
             <section className="p-8 bg-slate-900 rounded-[3.5rem] shadow-2xl text-white">
                <div className="flex justify-between items-center mb-6">
                  <label className="text-[11px] font-black uppercase tracking-widest text-white/40">{t('bend')}</label>
                  <button onClick={() => { engine.setWallCurvature(activeWall.id, 0); onUpdate(); }} className="text-[9px] font-black uppercase text-blue-400">{t('straighten')}</button>
                </div>
                <input type="range" min="-3000" max="3000" step="50" className="w-full h-3 bg-white/10 rounded-full appearance-none cursor-pointer accent-white" onChange={(e) => { engine.setWallCurvature(activeWall.id, Number(e.target.value)); onUpdate(); }} />
             </section>
          </div>
        ) : selection?.type === 'FLOOR' && floorStats ? (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
             {/* FLOOR EDITOR UI */}
             <div className="flex justify-between items-center mb-10">
               <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">{t('floorSurface')}</h3>
                  <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mt-1">{t('configFloor')}</p>
               </div>
               <div className="text-right">
                  <p className="text-2xl font-black text-emerald-500">{floorStats.totalCount}</p>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">{t('tilesNeeded')}</p>
               </div>
             </div>
             <section className="mb-10 p-8 bg-white border border-slate-100 rounded-[3.5rem] shadow-sm">
                 <div className="flex justify-between items-center mb-6">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t('floorColor')}</h4>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">{t('waste')} {Math.round(floorStats.wastePercentage)}%</p>
                 </div>
                 <div className="grid grid-cols-4 gap-3 mb-8">
                    {TILE_COLORS.map(c => (
                      <button key={c.name} onClick={() => setFloorConfig({...floorConfig, tileColor: c.value})} className={`aspect-square rounded-2xl border-4 transition-all ${floorConfig.tileColor === c.value ? 'border-emerald-500 scale-110 shadow-lg' : 'border-slate-50'}`} style={{ backgroundColor: c.value }} />
                    ))}
                 </div>
                 <div className="grid grid-cols-3 gap-3">
                    <div className="bg-slate-50 p-4 rounded-[2rem]">
                      <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">{t('tileW')}</label>
                      <input type="number" value={floorConfig.tileConfig.width} className="bg-transparent border-none font-black w-full" onChange={(e) => setFloorConfig({...floorConfig, tileConfig: {...floorConfig.tileConfig, width: Number(e.target.value)}})} />
                    </div>
                    <div className="bg-slate-50 p-4 rounded-[2rem]">
                      <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">{t('tileH')}</label>
                      <input type="number" value={floorConfig.tileConfig.height} className="bg-transparent border-none font-black w-full" onChange={(e) => setFloorConfig({...floorConfig, tileConfig: {...floorConfig.tileConfig, height: Number(e.target.value)}})} />
                    </div>
                    <div className="bg-slate-50 p-4 rounded-[2rem] border border-emerald-200">
                      <label className="text-[9px] font-black text-emerald-500 uppercase block mb-1">{t('gap')}</label>
                      <input type="number" value={floorConfig.tileConfig.gap} className="bg-transparent border-none font-black w-full text-emerald-600" onChange={(e) => setFloorConfig({...floorConfig, tileConfig: {...floorConfig.tileConfig, gap: Number(e.target.value)}})} />
                    </div>
                 </div>
              </section>
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            {/* DASHBOARD UI */}
            <div className="bg-slate-950 p-8 rounded-[3.5rem] text-white shadow-2xl mb-10">
               <div className="flex justify-between items-start mb-6">
                  <div>
                      <p className="text-4xl font-black tracking-tighter text-blue-400">{(walls.reduce((acc, w) => acc + engine.getWallLength(w), 0) / 1000).toFixed(2)}m</p>
                      <p className="text-[10px] font-bold uppercase opacity-40 mt-1">{t('totalPerimeter')}</p>
                  </div>
                  <div className="text-right">
                      <p className="text-4xl font-black tracking-tighter text-emerald-400">{estimateData.totalArea.toFixed(1)}m²</p>
                      <p className="text-[10px] font-bold uppercase opacity-40 mt-1">{t('totalSurface')}</p>
                  </div>
               </div>
               <div className="flex gap-2">
                  <div className="flex-1 bg-white/10 rounded-2xl p-3 text-center">
                      <p className="text-xl font-black">{walls.length}</p>
                      <p className="text-[9px] uppercase opacity-50">{t('walls')}</p>
                  </div>
                  <div className={`flex-1 rounded-2xl p-3 text-center ${isRoomClosed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
                      <p className="text-xl font-black">{isRoomClosed ? t('closed') : t('open')}</p>
                      <p className="text-[9px] uppercase opacity-50">{t('loop')}</p>
                  </div>
               </div>
               
               <button onClick={onShowEstimate} className="w-full mt-6 bg-white text-slate-900 py-4 rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-slate-100 active:scale-95 transition-all">
                  {t('viewEstimate')}
               </button>
            </div>

            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 mb-2">{t('segments')}</h4>
              {walls.map(w => (
                <div key={w.id} onClick={() => { setSelection({ type: 'WALL', id: w.id }); setIsOpen(true); }} className={`p-6 bg-white border border-slate-100 rounded-[2.5rem] flex justify-between items-center transition-all ${selection?.type === 'WALL' && selection.id === w.id ? 'ring-2 ring-blue-500 shadow-lg' : 'shadow-sm'}`}>
                  <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-[2rem] border-4 border-slate-50 shadow-inner" style={{ backgroundColor: w.tileColor }}></div>
                      <div><p className="text-lg font-black text-slate-800 leading-tight mb-0.5">{Math.round(engine.getWallLength(w))} mm</p><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{w.type === 'ARC' ? t('arcWall') : t('lineWall')}</p></div>
                  </div>
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg></div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
