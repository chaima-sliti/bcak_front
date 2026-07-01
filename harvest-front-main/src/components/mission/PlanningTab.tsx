import React from 'react';
import { Sliders } from 'lucide-react';
import type { Field } from '../../types';

interface PlanningTabProps {
  fields: Field[];
  selectedField: Field | null;
  setSelectedField: (field: Field) => void;
  isDrawingField: boolean;
  setIsDrawingField: (drawing: boolean) => void;
  drawFieldName: string;
  setDrawFieldName: (name: string) => void;
  drawCropType: 'wheat' | 'olive' | 'date_palm';
  setDrawCropType: (type: 'wheat' | 'olive' | 'date_palm') => void;
  handleSaveField: () => void;
  handleComposeMissionSubmit: (e: React.FormEvent) => void;
  composerName: string;
  setComposerName: (val: string) => void;
  composerType: 'wheat_survey' | 'olive_survey' | 'olive_orchard';
  setComposerType: (type: 'wheat_survey' | 'olive_survey' | 'olive_orchard') => void;
  composerAltitude: number;
  setComposerAltitude: (alt: number) => void;
  composerOverlap: number;
  setComposerOverlap: (lap: number) => void;
  composerSpeed: number;
  setComposerSpeed: (spd: number) => void;
  setDrawVertices?: (vertices: any[]) => void;
}

export function PlanningTab({
  fields = [],
  selectedField,
  setSelectedField,
  isDrawingField,
  setIsDrawingField,
  drawFieldName,
  setDrawFieldName,
  drawCropType,
  setDrawCropType,
  handleSaveField,
  handleComposeMissionSubmit,
  composerName,
  setComposerName,
  composerType,
  setComposerType,
  composerAltitude,
  setComposerAltitude,
  composerOverlap,
  setComposerOverlap,
  composerSpeed,
  setComposerSpeed,
  setDrawVertices
}: PlanningTabProps) {
  // Fonction sécurisée pour obtenir la surface
  const getFieldArea = (field: any): number => {
    if (!field) return 0;
    // Essaye d'abord area_hectares, puis area_ha, puis 0
    if (field.area_hectares !== undefined && field.area_hectares !== null) return field.area_hectares;
    if (field.area_ha !== undefined && field.area_ha !== null) return field.area_ha;
    return 0;
  };

  // Fonction sécurisée pour obtenir le nom
  const getFieldName = (field: any): string => {
    if (!field) return 'Champ sans nom';
    return field.name || 'Champ sans nom';
  };

  // Filtrer les champs valides - exclure les undefined/null et les objets sans id
  const validFields = Array.isArray(fields) 
    ? fields.filter(f => f && typeof f === 'object' && f.id)
    : [];

  // Debug - afficher dans la console
  console.log('🔍 PlanningTab - Fields reçus:', fields);
  console.log('🔍 PlanningTab - Champs valides:', validFields);

  return (
    <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-0 overflow-hidden bg-[#070b13]">
      {/* Left column options form */}
      <div className="xl:col-span-4 p-5 border-r border-slate-900 flex flex-col justify-between overflow-y-auto max-h-full space-y-5 text-xs">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-900 pb-2">
            <span className="text-xs font-black uppercase tracking-wider text-cyan-400">Constructeur d'espace verger</span>
            <span className="text-[9px] bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded font-mono font-black border border-slate-800">PostGIS</span>
          </div>

          <div className="bg-[#0b0f19] p-4 rounded border border-slate-900 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase text-[10px] text-slate-400">Parcelles disponibles</span>
              <button 
                onClick={() => {
                  setIsDrawingField(true);
                  alert("Pre-flight Action: Cliquez directement sur l'écran de la carte satellite à droite pour polygoniser votre verger.");
                }}
                className="bg-cyan-600 hover:bg-cyan-500 text-black px-2.5 py-1 rounded text-[9px] font-black uppercase tracking-wider cursor-pointer font-sans"
              >
                Nouveau verger
              </button>
            </div>

            {isDrawingField && (
              <div className="p-3 bg-[#0c1322] border border-cyan-800/60 rounded text-[10px] space-y-3">
                <p className="font-bold text-cyan-400 uppercase">Dessin vectoriel actif</p>
                
                <div className="space-y-2">
                  <div>
                    <label className="block text-[8px] uppercase tracking-wide text-slate-400 mb-0.5">Nom du verger</label>
                    <input 
                      type="text"
                      className="w-full bg-[#06080d] border border-slate-800 rounded p-2 text-white font-mono text-[10px] focus:outline-none"
                      value={drawFieldName}
                      onChange={e => setDrawFieldName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[8px] uppercase tracking-wide text-slate-400 mb-0.5">Type de Culture</label>
                    <select 
                      className="w-full bg-[#06080d] border border-slate-800 rounded p-2 text-white font-mono text-[10px] focus:outline-none"
                      value={drawCropType}
                      onChange={e => setDrawCropType(e.target.value as any)}
                    >
                      <option value="olive">Olivier (Tunisie)</option>
                      <option value="wheat">Blé</option>
                      <option value="date_palm">Palmier Dattier</option>
                    </select>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button 
                    onClick={handleSaveField}
                    className="bg-emerald-600 hover:bg-emerald-500 text-black font-black uppercase rounded p-1.5 flex-1 cursor-pointer"
                  >
                    Valider
                  </button>
                  <button 
                    onClick={() => {
                      setIsDrawingField(false);
                      if (setDrawVertices) {
                        setDrawVertices([]);
                      }
                    }}
                    className="bg-slate-900 border border-slate-800 text-slate-400 font-black uppercase rounded p-1.5 flex-1 cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2 max-h-32 overflow-y-auto">
              {validFields.length === 0 ? (
                <div className="p-3 text-center text-slate-400 text-[10px]">
                  Aucun champ disponible. Créez votre premier champ en cliquant sur "Nouveau verger" ci-dessus.
                </div>
              ) : (
                validFields.map((f) => (
                  <div 
                    key={f.id}
                    onClick={() => setSelectedField(f)}
                    className={`p-2 rounded border cursor-pointer font-mono text-[10px] transition-all flex justify-between items-center ${selectedField?.id === f.id ? 'bg-[#121c2d] border-cyan-500 text-cyan-400' : 'bg-[#06090f] border-slate-900 text-slate-400 hover:border-slate-800'}`}
                  >
                    <span className="font-bold">{getFieldName(f)}</span>
                    <span className="text-[9px] text-slate-500 font-normal">
                      {getFieldArea(f).toFixed(1)} ha
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <form onSubmit={handleComposeMissionSubmit} className="bg-[#0b0f19] p-4 rounded border border-slate-900 space-y-4">
            <div className="border-b border-slate-900 pb-1.5 mb-2">
              <span className="font-black uppercase text-[10px] text-slate-400">Algorithme d'optimisation de trajectoire</span>
            </div>

            <div>
              <label className="block text-[8px] uppercase tracking-wide text-slate-400 mb-1">Désignation du vol</label>
              <input 
                type="text" 
                required
                value={composerName}
                onChange={(e) => setComposerName(e.target.value)}
                className="bg-[#06080c] border border-slate-800 rounded w-full p-2 text-[10px] text-white font-mono focus:outline-none" 
                placeholder="Mission Sfax Survey"
              />
            </div>

            <div>
              <label className="block text-[8px] uppercase tracking-wide text-slate-400 mb-1">Type de balayage hélicoptique</label>
              <select 
                className="bg-[#06080c] border border-slate-800 rounded w-full p-2 text-[10px] text-white font-mono cursor-pointer focus:outline-none"
                value={composerType}
                onChange={(e) => setComposerType(e.target.value as any)}
              >
                <option value="olive_orchard">Orbitation par pied d'arbre (Mod 2A)</option>
                <option value="olive_survey">Lawnmower Verger (Mod 1B)</option>
                <option value="wheat_survey">Lawnmower Blé classique (Mod 1A)</option>
              </select>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-900">
              <div>
                <div className="flex justify-between text-[10px] text-slate-300">
                  <span>Altitude de vol projetée</span>
                  <span className="font-mono font-bold text-cyan-400">{composerAltitude} mètres</span>
                </div>
                <input 
                  type="range" min="20" max="100" 
                  className="w-full accent-cyan-400 bg-slate-950" 
                  value={composerAltitude} 
                  onChange={(e) => setComposerAltitude(parseInt(e.target.value))}
                />
              </div>

              <div>
                <div className="flex justify-between text-[10px] text-slate-300">
                  <span>Taux de recouvrement latéral</span>
                  <span className="font-mono font-bold text-cyan-400">{composerOverlap}%</span>
                </div>
                <input 
                  type="range" min="50" max="90" 
                  className="w-full accent-cyan-400 bg-slate-950" 
                  value={composerOverlap} 
                  onChange={(e) => setComposerOverlap(parseInt(e.target.value))}
                />
              </div>

              <div>
                <div className="flex justify-between text-[10px] text-slate-300">
                  <span>Vitesse de croisière théorique</span>
                  <span className="font-mono font-bold text-cyan-400">{composerSpeed} m/s</span>
                </div>
                <input 
                  type="range" min="2" max="10" 
                  className="w-full accent-cyan-400 bg-slate-950" 
                  value={composerSpeed} 
                  onChange={(e) => setComposerSpeed(parseInt(e.target.value))}
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-black py-2.5 rounded text-[10px] uppercase tracking-widest cursor-pointer mt-3 transition-all"
            >
              Créer le Plan de Vol orbital
            </button>
          </form>
        </div>
      </div>

      {/* Right mapping view area */}
      <div className="xl:col-span-8 bg-[#0b0f19] relative h-full min-h-[500px]">
        <div className="absolute inset-0 bg-[#0c1611]/80" style={{ 
          backgroundImage: 'radial-gradient(#1e293b 0.75px, transparent 0.75px)', 
          backgroundSize: '24px 24px' 
        }}></div>
        
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 p-5 bg-[#06080d]/90 rounded border border-slate-800/80 max-w-sm text-center select-none">
          <Sliders className="w-9 h-9 text-cyan-400 mx-auto mb-2" />
          <h4 className="text-white font-bold text-xs uppercase tracking-wider">Planification de trajectoirages</h4>
          <p className="text-slate-400 text-[10px] mt-1 leading-relaxed">
            L'algorithme de couverture calcule automatiquement les espacements orbitaux, triggers MAVLink de caméras, et angles de lacet par modèle de canopée.
          </p>
        </div>
      </div>
    </div>
  );
}