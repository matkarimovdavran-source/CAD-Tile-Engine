
import React from 'react';
import { useLanguage } from '../utils/LanguageContext';

interface EstimateModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
    totalArea: number;
    wallItems: any[];
    floorItem: any | null;
  };
}

export const EstimateModal: React.FC<EstimateModalProps> = ({ isOpen, onClose, data }) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-[70] bg-white overflow-y-auto animate-in fade-in slide-in-from-bottom-10 duration-300">
       <div className="sticky top-0 bg-white/90 backdrop-blur-xl border-b border-slate-100 p-6 flex justify-between items-center z-10">
          <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">{t('projectEstimate')}</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{t('bom')}</p>
          </div>
          <button onClick={onClose} className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
       </div>
       
       <div className="p-6 pb-24 space-y-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-slate-900 p-6 rounded-[2rem] text-white">
                <p className="text-4xl font-black tracking-tighter">{data.totalArea.toFixed(1)}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{t('totalSqm')}</p>
             </div>
             <div className="bg-blue-600 p-6 rounded-[2rem] text-white">
                <p className="text-4xl font-black tracking-tighter">
                    {data.wallItems.reduce((a: number, b: any) => a + b.tileRes.totalCount, 0) + (data.floorItem?.tileRes.totalCount || 0)}
                </p>
                <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest mt-1">{t('totalTiles')}</p>
             </div>
          </div>

          {/* Floor Section */}
          {data.floorItem && (
              <div>
                  <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-2">{t('flooring')}</h3>
                  <div className="bg-white border border-emerald-100 p-6 rounded-[2.5rem] shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 bg-emerald-50 rounded-bl-[2rem]"><span className="text-emerald-600 font-black text-xs">FLOOR</span></div>
                      <div className="flex items-start gap-6 mb-6">
                         <div className="w-20 h-20 rounded-[1.5rem] shadow-inner border-4 border-slate-50" style={{ backgroundColor: data.floorItem.config.tileColor }}></div>
                         <div>
                            <p className="text-xl font-black text-slate-900">{data.floorItem.tileName}</p>
                            <p className="text-xs font-bold text-slate-400 mt-1">{data.floorItem.config.tileConfig.width} x {data.floorItem.config.tileConfig.height} mm</p>
                            <p className="text-2xl font-black text-slate-900 mt-3">{data.floorItem.area.toFixed(2)} m²</p>
                         </div>
                      </div>
                      <div className="bg-slate-50 rounded-3xl p-5 flex justify-between items-center">
                          <div>
                              <p className="text-3xl font-black text-emerald-600">{data.floorItem.tileRes.totalCount}</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t('tilesQty')}</p>
                          </div>
                          <div className="text-right">
                              <p className="text-lg font-bold text-slate-700">{Math.round(data.floorItem.tileRes.wastePercentage)}%</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t('waste')}</p>
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {/* Walls Section */}
          <div>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-2">{t('wallSurfaces')}</h3>
              <div className="space-y-4">
                  {data.wallItems.map((w: any, i: number) => (
                      <div key={w.id} className="bg-white border border-slate-100 p-6 rounded-[2.5rem] shadow-sm">
                          <div className="flex justify-between items-start mb-4">
                              <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-2xl shadow-inner border-2 border-slate-50" style={{ backgroundColor: w.tileColor }}></div>
                                  <div>
                                      <p className="font-black text-slate-900 text-sm">{t('wall')} #{i+1}</p>
                                      <p className="text-[10px] font-bold text-slate-400">{w.tileName}</p>
                                  </div>
                              </div>
                              <div className="text-right">
                                  <p className="font-black text-slate-900">{w.area.toFixed(2)} m²</p>
                                  <p className="text-[9px] font-bold text-slate-400 uppercase">{t('area')}</p>
                              </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                              <div className="bg-slate-50 p-3 rounded-2xl">
                                  <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">{t('tileSize')}</p>
                                  <p className="font-bold text-slate-700 text-xs">{w.individualTileConfig?.width || 600}x{w.individualTileConfig?.height || 600}</p>
                              </div>
                              <div className="bg-blue-50 p-3 rounded-2xl">
                                  <p className="text-[9px] font-bold text-blue-400 uppercase mb-1">{t('count')}</p>
                                  <p className="font-black text-blue-600 text-lg">{w.tileRes.totalCount}</p>
                              </div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
       </div>
    </div>
  );
};
