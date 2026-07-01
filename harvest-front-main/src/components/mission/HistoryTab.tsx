import React from 'react';
import { Search, Sparkles } from 'lucide-react';
import type { Mission, Result } from '../../types';

interface HistoryTabProps {
  missions: Mission[];
  handleConsultResult: (id: string) => void;
  inspectionResult: Result | null;
  setInspectionResult: (res: Result | null) => void;
}

export function HistoryTab({
  missions = [],
  handleConsultResult,
  inspectionResult,
  setInspectionResult
}: HistoryTabProps) {
  // S'assurer que missions est un tableau valide
  const safeMissions = Array.isArray(missions) ? missions : [];
  
  // Filtrer les missions invalides et s'assurer qu'elles ont un id
  const validMissions = safeMissions.filter(m => m && typeof m === 'object' && m.id);

  // Fonction pour extraire les paramètres de manière sécurisée
  const getMissionParams = (mission: any) => {
    if (!mission) return { altitude: 0, overlap: 0, speed: 0, gsd_cm: 0 };
    
    // Si params est undefined ou null, retourner des valeurs par défaut
    const params = mission.params || {};
    
    return {
      altitude: typeof params.altitude === 'number' ? params.altitude : 0,
      overlap: typeof params.overlap === 'number' ? params.overlap : 0,
      speed: typeof params.speed === 'number' ? params.speed : 0,
      gsd_cm: typeof params.gsd_cm === 'number' ? params.gsd_cm : 0
    };
  };

  // Fonction sécurisée pour obtenir le nom du champ
  const getFieldName = (mission: any): string => {
    if (!mission) return 'Champ inconnu';
    return mission.field_name || mission.fieldId || 'Champ inconnu';
  };

  // Fonction sécurisée pour obtenir le type
  const getMissionType = (mission: any): string => {
    if (!mission) return 'Mission inconnue';
    return mission.type || 'Mission inconnue';
  };

  // Fonction sécurisée pour obtenir l'état
  const getMissionState = (mission: any): string => {
    if (!mission) return 'inconnu';
    return mission.state || 'inconnu';
  };

  // Fonction sécurisée pour obtenir la date
  const getMissionDate = (mission: any): string => {
    if (!mission) return 'Date inconnue';
    const date = mission.created_at || mission.createdAt;
    if (!date) return 'Date inconnue';
    try {
      return new Date(date).toLocaleDateString('fr-FR');
    } catch {
      return 'Date inconnue';
    }
  };

  // Déterminer la classe CSS pour l'état
  const getStateBadgeClass = (state: string) => {
    const stateMap: Record<string, string> = {
      'completed': 'bg-emerald-950/40 text-[#10b981] border border-emerald-950',
      'in_flight': 'bg-cyan-950/40 text-cyan-400 border border-cyan-950',
      'aborted': 'bg-red-950/40 text-red-400 border border-red-950',
      'planned': 'bg-blue-950/40 text-blue-400 border border-blue-950',
      'draft': 'bg-slate-950/40 text-slate-400 border border-slate-900'
    };
    return stateMap[state] || 'bg-slate-950/40 text-slate-400 border border-slate-900';
  };

  // Traduire l'état en français
  const translateState = (state: string): string => {
    const states: Record<string, string> = {
      'draft': 'Brouillon',
      'planned': 'Planifiée',
      'in_flight': 'En vol',
      'completed': 'Terminée',
      'aborted': 'Annulée',
      'failed': 'Échouée',
      'processing': 'En traitement'
    };
    return states[state] || state;
  };

  // Debug - afficher les données reçues
  console.log('🔍 HistoryTab - Missions reçues:', missions);
  console.log('🔍 HistoryTab - Missions valides:', validMissions);
  console.log('🔍 HistoryTab - Première mission:', validMissions[0]);

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-[#070b13]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-[#0b0f19] rounded border border-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative text-xs">
            <Search className="w-4.5 h-4.5 text-slate-500 absolute left-3 top-2" />
            <input 
              type="text" 
              placeholder="Rechercher nom, drone..." 
              className="bg-[#06080d] border border-slate-700/80 rounded pl-9 pr-3 py-1.5 text-white focus:outline-none w-48 font-mono text-[10px]"
            />
          </div>
        </div>
        <span className="hidden sm:inline font-mono text-[9px] uppercase tracking-widest text-[#10b981] font-black">
          BASE DE DIAGNOSTICS SYNC
        </span>
      </div>

      <div className="bg-[#0b0f19] rounded border border-slate-900 overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-900 bg-slate-950 text-slate-400 uppercase tracking-widest font-black text-[9px]">
              <th className="p-4 font-mono">Date Vol</th>
              <th className="p-4 font-sans">Type d'analyse</th>
              <th className="p-4">Champ</th>
              <th className="p-4">Paramètres</th>
              <th className="p-4">Résultat de Vol</th>
              <th className="p-4 text-center">Post-Analyse</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900 font-mono text-[11px]">
            {validMissions.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  Aucune mission disponible. Créez votre première mission dans l'onglet "Planifier".
                </td>
              </tr>
            ) : (
              validMissions.map((m) => {
                const params = getMissionParams(m);
                const state = getMissionState(m);
                return (
                  <tr key={m.id} className="hover:bg-[#070b13] transition">
                    <td className="p-4 text-slate-300 font-bold">
                      {getMissionDate(m)}
                    </td>
                    <td className="p-4 uppercase text-white font-sans font-extrabold">
                      {getMissionType(m).replace(/_/g, ' ')}
                    </td>
                    <td className="p-4 text-slate-400 font-sans">
                      {getFieldName(m)}
                    </td>
                    <td className="p-4 text-slate-300">
                      Alt: {params.altitude}m / Rec: {params.overlap}% / Vit: {params.speed}m/s
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${getStateBadgeClass(state)}`}>
                        {translateState(state)}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleConsultResult(m.id)}
                        className="bg-[#1e293b] hover:bg-cyan-600 hover:text-black text-slate-300 font-bold px-3 py-1.5 rounded uppercase text-[9px] font-sans transition-all cursor-pointer"
                      >
                        Consulter les résultats
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {inspectionResult && (
        <div className="p-5 bg-[#0b0f19] rounded border border-cyan-500/40 space-y-5 text-xs font-mono">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
            <div>
              <h4 className="text-white font-black text-sm uppercase font-sans">Analyse d'échantillons d'anomalies</h4>
              <p className="text-slate-500 text-[10px] mt-0.5">Indices de chlorophylle par pixel orthomosaïque WebODM.</p>
            </div>
            <button 
              onClick={() => setInspectionResult(null)}
              className="text-slate-400 hover:text-white uppercase font-black text-[10px]"
            >
              FERMER ✕
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="space-y-3">
              <div className="p-3 bg-[#06080d] rounded border border-slate-900">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Vigueur NDVI</span>
                <span className="text-2xl font-black text-emerald-400">
                  {inspectionResult.metrics?.healthy_pct || 0}% sains
                </span>
              </div>
              <div className="p-3 bg-[#06080d] rounded border border-slate-900">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Parasites détectés</span>
                <span className="text-2xl font-black text-red-400">
                  {inspectionResult.metrics?.diseased_pct || 0}% infectés
                </span>
              </div>
              <div className="p-3 bg-[#06080d] rounded border border-slate-900">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Arbres recensés</span>
                <span className="text-lg font-bold text-white">
                  {inspectionResult.metrics?.tree_count || 0}
                </span>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="bg-[#0a0f19] p-4 rounded border border-cyan-500/10 space-y-3">
                <div className="flex items-center space-x-1.5 text-cyan-400">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Recommandations IA</span>
                </div>
                <div className="space-y-2.5 text-[11px] text-slate-300 font-sans leading-relaxed">
                  {inspectionResult.recommendations && inspectionResult.recommendations.length > 0 ? (
                    inspectionResult.recommendations.map((rec, i) => (
                      <div key={i} className="flex items-start space-x-2">
                        <span className="bg-cyan-950/60 text-cyan-400 font-mono text-[9px] w-4 h-4 rounded-full flex items-center justify-center shrink-0 font-black mt-0.5">
                          {i + 1}
                        </span>
                        <p>{rec}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400">Aucune recommandation disponible.</p>
                  )}
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded border border-slate-900">
                <span className="text-[8px] text-slate-500 uppercase tracking-widest block mb-1">Visualiseur NDVI</span>
                <div className="h-32 bg-[#0d160c] rounded relative overflow-hidden flex items-center justify-center">
                  <div className="absolute top-4 left-1/4 w-12 h-12 bg-red-600/35 rounded-full filter blur-xl animate-pulse"></div>
                  <div className="absolute bottom-6 right-1/3 w-16 h-16 bg-emerald-600/20 rounded-full filter blur-lg"></div>
                  <span className="absolute bottom-2 text-[8px] uppercase tracking-wide text-center text-slate-400">
                    Rouge = Stress / Vert = NDVI optimal
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}