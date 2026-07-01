import React from 'react';
import { 
  Compass, 
  Map as MapIcon, 
  Settings, 
  History, 
  Play, 
  Square, 
  AlertTriangle, 
  Layers, 
  User, 
  CheckCircle2, 
  Activity, 
  Upload, 
  Search, 
  Plus, 
  ChevronRight, 
  Database, 
  Wind, 
  Battery, 
  Cpu, 
  Sparkles,
  FileText,
  RotateCcw,
  Check,
  Power,
  Sliders,
  Send,
  LogOut,
  RefreshCw,
  HelpCircle,
  Bell,
  Trash,
  Skull,
  Pause,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Mission, Field, Drone, Result } from './types';

// ============================================================================
// 1. SIMULATION TAB (COCKPIT FLIGHT INTERFACE)
// ============================================================================
interface SimulationTabProps {
  fields: Field[];
  selectedFleetId: string;
  setSelectedFleetId: (id: string) => void;
  latestTelemetry: any;
  isArmed: boolean;
  setIsArmed: (armed: boolean) => void;
  checkedCount: number;
  checklist: any[];
  handleCheck: (id: string) => void;
  handleStartMissionExecution: () => void;
  handleAbortMission: () => void;
  isDrawingField: boolean;
  drawVertices: { x: number; y: number }[];
  handleMapCanvasClick: (e: React.MouseEvent<SVGSVGElement>) => void;
  fleetList: { id: string; name: string; model: string; active: boolean }[];
}

export function SimulationTab({
  fields,
  selectedFleetId,
  setSelectedFleetId,
  latestTelemetry,
  isArmed,
  setIsArmed,
  checkedCount,
  checklist,
  handleCheck,
  handleStartMissionExecution,
  handleAbortMission,
  isDrawingField,
  drawVertices,
  handleMapCanvasClick,
  fleetList
}: SimulationTabProps) {
  return (
    <div className="flex-1 flex h-full max-w-full overflow-hidden">
      {/* LEFT FLOTTE STRIP COLUMN */}
      <div className="w-[50px] bg-[#04060a] border-r border-slate-900 flex flex-col items-center py-3 space-y-2 select-none">
        <span className="text-[7px] text-slate-500 font-black tracking-widest uppercase mb-1">FLOTTE</span>
        
        <button className="w-7 h-7 bg-[#0b0f19] border border-slate-800 text-slate-400 rounded flex items-center justify-center hover:text-white hover:border-slate-700 transition cursor-pointer mb-2">
          <Plus className="w-3.5 h-3.5" />
        </button>

        {fleetList.map(item => (
          <button 
            key={item.id}
            onClick={() => setSelectedFleetId(item.id)}
            className={`w-[34px] py-1.5 rounded flex flex-col items-center justify-center relative transition-all cursor-pointer ${selectedFleetId === item.id ? 'bg-[#121c2c] border border-cyan-500/70 text-cyan-400' : 'bg-[#080d15] border border-slate-900 text-slate-400 hover:text-white'}`}
          >
            <span className="font-mono text-[10px] font-black">{item.id}</span>
            {item.active && (
              <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500 border border-black shadow"></span>
            )}
          </button>
        ))}
      </div>

      {/* DOUBLE COLUMN LAYOUT: LEFT SIDE HUD & PARAMETERS / CENTER MAP SATELLITE OVERLAY */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-0 overflow-y-auto max-w-full">
        {/* LEFT SIDE: TELEMETRY PANEL (3 cols) */}
        <div className="xl:col-span-3 bg-[#06090f] border-r border-slate-900 p-3 space-y-3 flex flex-col justify-between max-h-full overflow-y-auto text-xs">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center space-x-1.5">
                <h2 className="text-sm font-extrabold text-white">Alpha-1</h2>
                <span className="bg-[#1d4ed8]/20 text-[#1e40af] text-[8px] font-black tracking-wider uppercase px-1.5 py-0.5 rounded border border-[#1e40af]/40">
                  EN MISSION
                </span>
              </div>
              <span className="text-slate-500 hover:text-white cursor-pointer uppercase text-[9px] font-black">✕</span>
            </div>

            <div className="flex border-b border-slate-900 pb-1.5 mb-3 select-none text-[10px] uppercase font-bold tracking-wider text-slate-400 overflow-x-auto whitespace-nowrap gap-3">
              <span className="text-cyan-400 border-b-2 border-cyan-400 pb-1 cursor-pointer">Aperçu</span>
              <span className="hover:text-white cursor-pointer">Paramètres</span>
              <span className="hover:text-white cursor-pointer">Vols</span>
              <span className="hover:text-white cursor-pointer">Configurer</span>
              <span className="hover:text-white cursor-pointer">Radio</span>
              <span className="hover:text-white cursor-pointer">Agent</span>
              <span className="hover:text-white cursor-pointer">Système</span>
              <span className="hover:text-white cursor-[#64748b]">Black Box</span>
            </div>

            {/* ARTIFICIAL HUD SYSTEM CANVAS */}
            <div className="relative bg-[#344e28]/70 border border-[#4d7c0f] h-48 rounded overflow-hidden flex flex-col justify-between p-2">
              <div className="w-full flex flex-col items-center select-none">
                <div className="flex justify-center items-center h-4 text-[#10b981] font-mono text-[9px] relative w-36 overflow-hidden">
                  <span className="absolute left-0">20</span>
                  <span className="absolute left-6">30</span>
                  <span className="font-extrabold text-white bg-black/80 px-1 border border-emerald-500 rounded text-[10px] z-10">044°</span>
                  <span className="absolute right-6">50</span>
                  <span className="absolute right-0">60</span>
                </div>
                <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-white mt-0.5"></div>
              </div>

              <div className="absolute inset-x-8 inset-y-10 flex justify-between items-center z-10 pointer-events-none font-mono">
                <div className="flex items-center space-x-1.5 bg-black/85 border border-[#10b981] px-1 rounded text-white text-[10px] font-bold">
                  <span className="text-[#10b981] text-[7px] font-black">SPD</span>
                  <span>{latestTelemetry.speed_ms.toFixed(1)}</span>
                </div>

                <svg className="w-24 h-20 text-[#10b981]">
                  <line x1="5" y1="40" x2="35" y2="40" stroke="#10b981" strokeWidth="2" />
                  <line x1="60" y1="40" x2="90" y2="40" stroke="#10b981" strokeWidth="2" />
                  <circle cx="47" cy="40" r="3" fill="none" stroke="#10b981" strokeWidth="2" />

                  <g style={{ transform: `translateY(${Math.sin(latestTelemetry.gps.alt / 10) * 12}px) rotate(${latestTelemetry.gps.alt * 0.4}deg)`, transformOrigin: '47px 40px' }} className="transition-transform duration-300">
                    <line x1="20" y1="15" x2="75" y2="15" stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
                    <text x="78" y="18" fill="#10b981" fontSize="7">-20</text>
                    <line x1="25" y1="28" x2="70" y2="28" stroke="#10b981" strokeWidth="1" />
                    <text x="73" y="31" fill="#10b981" fontSize="7">10</text>
                    <line x1="25" y1="52" x2="70" y2="52" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
                    <text x="73" y="55" fill="#10b981" fontSize="7">-10</text>
                    <line x1="20" y1="65" x2="75" y2="65" stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
                    <text x="78" y="68" fill="#10b981" fontSize="7">-20</text>
                  </g>
                </svg>

                <div className="flex items-center space-x-1.5 bg-black/85 border border-[#10b981] px-1 rounded text-[#a7f3d0] text-[10px] font-bold">
                  <span>{latestTelemetry.gps.alt.toFixed(1)}</span>
                  <span className="text-[#10b981] text-[7px] font-black font-sans">ALT</span>
                </div>
              </div>

              <div className="absolute inset-0 flex justify-center items-center pointer-events-none select-none z-0">
                <span className="text-[17px] font-black tracking-widest text-red-500 opacity-80 uppercase animate-pulse">
                  ARMED
                </span>
              </div>

              <div className="flex items-end justify-between font-mono text-[9px] text-[#10b981]">
                <div className="flex flex-col">
                  <span className="font-extrabold">★ 17 SAT</span>
                  <span className="text-[8px] opacity-75 font-sans font-bold">AUTO</span>
                </div>
                
                <div className="flex flex-col items-center">
                  <span className="text-white font-bold">{latestTelemetry.battery_pct}%</span>
                  <div className="w-16 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-emerald-900">
                    <div className="h-full bg-[#10b981]" style={{ width: `${latestTelemetry.battery_pct}%` }}></div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-emerald-300 font-bold">● 00:00</span>
                </div>
              </div>
            </div>

            {/* STATS TELEMETRY READOUT GRID */}
            <div className="grid grid-cols-4 gap-1.5 mt-2 text-center select-none font-mono">
              <div className="bg-[#0b1019] p-1.5 rounded border border-slate-900">
                <p className="text-[14px] font-black text-white">{latestTelemetry.gps.alt.toFixed(1)}m</p>
                <p className="text-[8px] text-slate-500 font-bold uppercase">ALT</p>
              </div>
              <div className="bg-[#0b1019] p-1.5 rounded border border-slate-900">
                <p className="text-[14px] font-black text-[#10b981]">{latestTelemetry.speed_ms.toFixed(1)}</p>
                <p className="text-[8px] text-slate-500 font-bold uppercase">SPD</p>
              </div>
              <div className="bg-[#0b1019] p-1.5 rounded border border-slate-900">
                <p className="text-[14px] font-black text-white">044°</p>
                <p className="text-[8px] text-slate-500 font-bold uppercase">HDG</p>
              </div>
              <div className="bg-[#0b1019] p-1.5 rounded border border-slate-900">
                <p className="text-[14px] font-black text-[#10b981]">{latestTelemetry.v_speed > 0 ? '+' : ''}{latestTelemetry.v_speed.toFixed(1)}</p>
                <p className="text-[8px] text-slate-500 font-bold uppercase">VS</p>
              </div>
            </div>
          </div>

          {/* Pre-flight & Checklist Controllers */}
          <div className="space-y-2 pt-2 border-t border-slate-900">
            <div className="bg-[#0a0d14] p-3 rounded border border-slate-900">
              <div className="flex justify-between items-center text-[10px] mb-1">
                <span className="text-slate-400 font-extrabold uppercase">ÉQUIPEMENT</span>
                <span className="text-cyan-500 hover:underline cursor-pointer font-bold uppercase">Modifier l'équipement</span>
              </div>
              <p className="text-white font-semibold text-[11px]">Aucun équipement sélectionné</p>
            </div>

            <div className="bg-[#0a0d14] p-3 rounded border border-slate-900 text-[10px] select-none">
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-400 font-extrabold uppercase">Vérification pré-vol</span>
                <span className="font-mono font-black text-[#10b981]">{checkedCount}/18</span>
              </div>

              <div className="space-y-1.5 max-h-24 overflow-y-auto">
                {checklist.map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => handleCheck(item.id)}
                    className="flex items-center space-x-2 cursor-pointer hover:text-white text-slate-300"
                  >
                    <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${item.checked ? 'border-[#10b981] bg-[#10b981]/20' : 'border-slate-800'}`}>
                      {item.checked && <Check className="w-2.5 h-2.5 text-[#10b981]" />}
                    </div>
                    <span className="text-[9px]">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* DÉSARMER BUTTON & PRESETS CONTROL */}
          <div className="space-y-2 pt-2 border-t border-slate-900 select-none">
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => {
                  setIsArmed(!isArmed);
                  if (isArmed) {
                    alert('Station Sol AGRI-OWL: moteurs du récepteur MAVLink désarmés avec succès.');
                  } else {
                    alert('Avertissement GCS: moteurs Pixhawk armés. Prêt pour le décollage immédiat.');
                  }
                }}
                className={`flex-1 py-3 px-2 rounded font-black tracking-widest text-center uppercase flex items-center justify-center space-x-1.5 cursor-pointer transition ${isArmed ? 'bg-[#ef4444]/10 text-red-400 border border-red-500/45 hover:bg-red-950' : 'bg-emerald-600 hover:bg-emerald-500 text-black'}`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{isArmed ? 'DÉSARMER' : 'ARMER'}</span>
              </button>

              <select className="bg-[#0b0f19] border border-slate-800 text-slate-300 rounded font-bold font-mono py-2.5 px-3 uppercase text-[10px] w-24 focus:outline-none">
                <option>Auto</option>
                <option>Guided</option>
                <option>Loiter</option>
                <option>Manual</option>
              </select>
            </div>

            <div className="grid grid-cols-7 gap-1">
              <button title="Pause" className="bg-[#0b0f19] hover:bg-slate-800 p-2 border border-slate-900 rounded flex items-center justify-center text-slate-300">
                <Pause className="w-3 h-3" />
              </button>
              <button 
                onClick={handleAbortMission}
                title="Retour maison (RTL)"
                className="bg-[#0b0f19] hover:bg-slate-800 p-2 border border-slate-900 rounded flex items-center justify-center text-slate-300"
              >
                <Compass className="w-3 h-3" />
              </button>
              <button title="Fixer Altitude à 10m" className="font-mono text-[9px] font-black bg-[#0b0f19] hover:bg-slate-800 p-2 border border-slate-900 rounded flex items-center justify-center text-slate-300">
                10
              </button>
              <button 
                onClick={handleStartMissionExecution}
                title="Décollage Automatique"
                className="bg-[#0b0f19] hover:bg-slate-800 p-2 border border-slate-900 rounded flex items-center justify-center text-slate-300"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button title="Atterrissage automatique" className="bg-[#0b0f19] hover:bg-slate-800 p-2 border border-slate-900 rounded flex items-center justify-center text-slate-300">
                <ArrowDown className="w-3 h-3" />
              </button>
              <button title="Annuler commande" className="bg-[#0b0f19] hover:bg-slate-800 p-2 border border-slate-900 rounded flex items-center justify-center text-slate-300">
                <Square className="w-3 h-3" />
              </button>
              <button 
                onClick={() => {
                  setIsArmed(false);
                  alert('CRITICAL GCS: Ordre de coupure immédiate de l\'interrupteur d\'alimentation de l\'actionneur envoyé.');
                }}
                title="Coupe-circuit moteur (Emergency Cut-off)"
                className="bg-[#3b0712] hover:bg-red-950 p-2 border border-red-900/60 rounded flex items-center justify-center text-red-400"
              >
                <Skull className="w-3 h-3" />
              </button>
            </div>

            <button className="w-full bg-[#0a0f19] hover:bg-slate-800 border border-slate-900 text-slate-300 font-bold py-1.5 rounded uppercase text-[9px] tracking-wider flex items-center justify-center gap-1.5 cursor-pointer">
              <Compass className="w-3 h-3" />
              <span>Follow Me</span>
            </button>
          </div>

          {/* HEALTH INDICATOR PANEL */}
          <div className="pt-2 border-t border-slate-900 select-none">
            <span className="text-[8px] text-slate-500 font-black tracking-widest uppercase block mb-1">SANTÉ</span>
            <div className="grid grid-cols-4 gap-x-2 gap-y-1 text-[8px] uppercase tracking-wider font-extrabold text-slate-400">
              {['Gyro', 'Accel', 'Compass', 'Baro', 'GPS', 'Motors', 'RC', 'AHRS'].map(sys => (
                <div key={sys} className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>{sys}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: FULL SATELLITE TACTICAL FIELD MAP */}
        <div className="xl:col-span-9 bg-[#0b0f19] relative min-h-[500px] flex flex-col justify-between overflow-hidden">
          <div className="absolute top-2 left-3 z-20 flex items-center space-x-3 bg-black/70 px-3 py-1.5 rounded border border-slate-900 text-[10px] select-none uppercase font-bold tracking-wider">
            <span className="text-white cursor-pointer hover:text-cyan-400">Carte</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400 cursor-pointer hover:text-white">Voler</span>
          </div>

          {/* SATELLITE IMAGERY CANVAS RENDERER */}
          <div className="flex-1 w-full h-full relative" style={{ minHeight: '600px' }}>
            <div className="absolute inset-0 bg-[#162a12] opacity-80" style={{ 
              backgroundImage: `
                radial-gradient(ellipse at center, rgba(16, 185, 129, 0.15) 0%, rgba(6, 8, 12, 0.95) 100%),
                repeating-linear-gradient(0deg, transparent, transparent 38px, rgba(0, 0, 0, 0.1) 39px, transparent 40px),
                repeating-linear-gradient(90deg, transparent, transparent 38px, rgba(0, 0, 0, 0.1) 39px, transparent 40px)
              `
            }}>
              {/* Painted Runway strips mimicking an airport satellite layout */}
              <div className="absolute top-[28%] left-[5%] right-[2%] h-[40px] bg-[#1e293b]/70 border-y border-slate-700/50 transform skew-x-12 flex items-center justify-between px-10">
                {Array.from({ length: 15 }).map((_, i) => (
                  <div key={i} className="w-8 h-1 bg-white/70"></div>
                ))}
              </div>

              {/* Surrounding agriculture olive groves boxes mimicking a farm estate land */}
              <div className="absolute top-12 left-1/3 w-36 h-28 bg-[#152e0d]/40 border border-[#2d5c19]/30 rounded"></div>
              <div className="absolute bottom-20 left-16 w-44 h-32 bg-[#122e0a]/40 border border-[#235310]/30 rounded flex justify-center items-center">
                <span className="text-[8px] text-[#4d7c0f] font-mono tracking-widest font-black uppercase">ZONE DE CULTURE A - SFAX</span>
              </div>
              <div className="absolute bottom-12 right-24 w-52 h-20 bg-[#183d10]/40 border border-[#245815]/30 rounded"></div>
            </div>

            {/* Map graphics overlays: drone triangle paths, geofences, lines */}
            <svg 
              onClick={handleMapCanvasClick}
              className="absolute inset-0 w-full h-full cursor-crosshair"
            >
              {/* Drawn active geofence field polygon */}
              {fields.map(f => {
                if (f.geom && f.geom.coordinates && f.geom.coordinates[0]) {
                  const scale = 250000;
                  const coords = f.geom.coordinates[0];
                  const points = coords.map(c => {
                    const x = 320 + (c[0] - 10.7420) * scale;
                    const y = 300 - (c[1] - 34.7820) * scale;
                    return `${x},${y}`;
                  }).join(' ');

                  return (
                    <g key={f.id}>
                      <polygon 
                        points={points} 
                        fill="none" 
                        stroke="#3b82f6" 
                        strokeWidth="2" 
                        strokeDasharray="4 3"
                        className="opacity-70"
                      />
                      <text 
                        x={300} 
                        y={280} 
                        fill="#60a5fa" 
                        fontSize="9" 
                        fontWeight="bold"
                        fontFamily="monospace"
                        className="uppercase"
                      >
                        {f.name}
                      </text>
                    </g>
                  );
                }
                return null;
              })}

              {/* Interactive drawn vertices lines */}
              {isDrawingField && drawVertices.length > 0 && (
                <g>
                  <polyline 
                    points={drawVertices.map(v => `${v.x},${v.y}`).join(' ')} 
                    fill="none" 
                    stroke="#60a5fa" 
                    strokeWidth="2" 
                  />
                  {drawVertices.map((v, i) => (
                    <circle key={i} cx={v.x} cy={v.y} r="5" fill="#2563eb" stroke="#fff" strokeWidth="1" />
                  ))}
                </g>
              )}

              {/* NEON-GREEN DRONE DASHED TRACK WAYPOINTS LINE */}
              <path 
                d="M 120 450 L 320 220 L 520 220 L 550 250 L 580 430" 
                fill="none" 
                stroke="#10b981" 
                strokeWidth="2" 
                strokeDasharray="5, 3"
                className="opacity-90"
              />

              {/* Planned waypoints coordinates points disks */}
              <circle cx="120" cy="450" r="4" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="320" cy="220" r="4" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="520" cy="220" r="4" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="550" cy="250" r="4" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="580" cy="430" r="4" fill="none" stroke="#f59e0b" strokeWidth="1.5" />

              {/* LIVE ACTIVE DRONE GLOWING GREEN TRIANGLE MARKER */}
              {isArmed && (
                <g style={{ transform: `translate(${200 + latestTelemetry.wp_index * 25}px, ${300 - latestTelemetry.wp_index * 10}px)` }} className="transition-all duration-1000 ease-in-out">
                  <circle cx="0" cy="0" r="16" fill="none" stroke="#10b981" strokeWidth="1" className="animate-ping" />
                  <polygon 
                    points="-6,8 0,-10 6,8 0,4" 
                    fill="#10b981" 
                    stroke="#fff" 
                    strokeWidth="1.5" 
                    style={{ transform: `rotate(${latestTelemetry.heading}deg)` }}
                  />
                  <line x1="0" y1="-10" x2="0" y2="-45" stroke="#10b981" strokeWidth="1" strokeDasharray="2 1" />
                </g>
              )}
            </svg>

            {/* FRONT-LEFT FLOATING WIDGET PILLS OVERLAYS */}
            <div className="absolute top-12 left-3 z-10 space-y-2 select-none font-mono">
              <div className="bg-[#10b981]/15 text-[#10b981] text-[9px] font-black px-2 py-1 rounded border border-[#10b981]/30 uppercase flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>3D Fix | 17 SAT</span>
              </div>

              <div className="bg-black/85 p-2 rounded border border-slate-900 text-[8px] text-slate-300 space-y-1 w-28">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-[1.5px] bg-[#10b981]"></span>
                  <span>HDG</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-[1.5px] bg-cyan-400 border-t border-dashed"></span>
                  <span>Track-WP</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-[1.5px] bg-[#f59e0b] border-t border-dashed"></span>
                  <span>TGT HDG</span>
                </div>
              </div>
            </div>

            {/* TOP CENTER TACTICAL TELEMETRY HEADBAR PILL overlay */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 bg-black/85 px-4 py-2 rounded-md border border-slate-900/80 font-mono text-[9px] text-[#10b981] flex items-center justify-between gap-5 select-none shadow-2xl">
              <div className="flex items-center space-x-1">
                <span className="text-slate-500 uppercase">WP</span>
                <span className="text-white font-extrabold">{latestTelemetry.wp_index}/{latestTelemetry.wp_total}</span>
              </div>
              <div className="flex items-center space-x-1 border-l border-slate-900 pl-3">
                <span className="text-slate-500 uppercase font-sans">⇾</span>
                <span className="text-white font-extrabold">272m</span>
              </div>
              <div className="flex items-center space-x-1 border-l border-slate-900 pl-3">
                <span className="text-slate-500 uppercase">ETA</span>
                <span className="text-white font-extrabold">34s</span>
              </div>
              <div className="flex items-center space-x-1 border-l border-slate-900 pl-3">
                <span className="text-slate-500 uppercase">XTE</span>
                <span className="text-[#10b981] font-bold">0.0m</span>
              </div>
            </div>

            {/* FLOATING ACTION OVERLAYS RIGHT-TOP */}
            <div className="absolute top-3 right-3 z-20 flex items-center space-x-2 select-none">
              <button className="bg-[#fbbf24]/10 hover:bg-[#fbbf24]/20 text-[#fbbf24] border border-[#fbbf24]/50 py-1.5 px-3 rounded uppercase text-[9px] font-black tracking-widest cursor-pointer transition">
                PAUSE
              </button>
              <button className="bg-black/85 hover:bg-slate-900 text-slate-300 py-1 px-2 text-[9px] rounded font-bold uppercase transition">
                Immersif
              </button>
              <div className="bg-black/85 px-2 py-1 text-[9px] rounded font-mono uppercase flex items-center space-x-1.5 border border-slate-900">
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse"></span>
                <span className="text-slate-400 font-bold">REC</span>
              </div>
            </div>

            {/* COORDINATES overlay indicators BOTTOM-LEFT */}
            <div className="absolute bottom-3 left-3 z-10 bg-black/80 px-2.5 py-1.5 rounded border border-slate-900 font-mono text-[9px] text-[#10b981] select-none shadow">
              {latestTelemetry.gps.lat.toFixed(6)}, {latestTelemetry.gps.lng.toFixed(6)}
            </div>

            {/* BOTTOM RIGHT COMMAND OVERLAY BUTTONS BAR */}
            <div className="absolute bottom-3 right-3 z-20 bg-black/90 p-1 rounded-md border border-slate-900/80 flex items-center space-x-1 shadow-2xl text-[9px] font-black uppercase tracking-wider select-none pr-3 pl-1.5">
              <button className="bg-[#111827] text-slate-400 py-1.5 px-3 rounded text-[8px] hover:text-white transition">
                MEASURE
              </button>
              <button className="bg-[#111827] text-slate-400 py-1.5 px-3 rounded text-[8px] hover:text-white transition">
                PLAN
              </button>
              <button className="bg-[#1d4ed8]/30 border border-[#2563eb]/50 text-[#60a5fa] py-1.5 px-3 rounded text-[8px] hover:bg-[#2563eb]/20 transition">
                FOLLOW
              </button>
            </div>
          </div>

          {/* Timeline slider for MAVLink waypoint progress */}
          <div className="p-3 bg-[#070b12] border-t border-slate-900 text-[10px] flex justify-between items-center select-none font-mono">
            <span className="text-slate-400 uppercase tracking-widest font-black">Progression de l'Étape :</span>
            <div className="flex-1 mx-4 bg-[#111827] h-2 rounded-full overflow-hidden border border-slate-900 relative">
              <div 
                className="bg-cyan-500 h-full transition-all duration-300"
                style={{ width: `${(latestTelemetry.wp_index / latestTelemetry.wp_total) * 100}%` }}
              ></div>
            </div>
            <span className="font-extrabold text-[#10b981]">{latestTelemetry.wp_index} / {latestTelemetry.wp_total} WAYPOINTS</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. DASHBOARD VIEW (TABLEAU DE BORD)
// ============================================================================
interface DashboardTabProps {
  fields: Field[];
  missions: Mission[];
}

export function DashboardTab({ fields, missions }: DashboardTabProps) {
  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-[#070b13]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white font-mono uppercase">VUE D'ENSEMBLE RELEVÉS</h2>
          <p className="text-xs text-slate-400 mt-1">Données d'aide à la décision agricole par drone au Sahel tunisien.</p>
        </div>
        
        <div className="flex items-center space-x-3 bg-[#0b0f19] px-4 py-2 rounded border border-slate-900 select-none">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          <div className="text-left font-mono">
            <p className="text-[8px] text-slate-500 uppercase font-black">Émetteur MAVLink</p>
            <p className="text-[10px] font-extrabold text-white">SITL CONNECTÉ</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="bg-[#0b0f19] p-5 rounded border border-slate-900 relative">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Surfaces Enregistrées</p>
          <p className="text-2xl font-extrabold text-white mt-2 font-mono">
            {fields.length > 0 ? fields.length : 3} <span className="text-xs font-semibold text-slate-400">champs</span>
          </p>
          <div className="mt-2 text-[10px] text-cyan-400 flex items-center space-x-1">
            <MapIcon className="w-3.5 h-3.5" />
            <span>Polygonisés en base</span>
          </div>
        </div>

        <div className="bg-[#0b0f19] p-5 rounded border border-slate-900 relative">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Flotte Drone Locale</p>
          <p className="text-2xl font-extrabold mt-2 text-cyan-400 font-mono">
            7 <span className="text-xs font-semibold text-slate-400">modèles</span>
          </p>
          <div className="mt-2 text-[10px] text-slate-400 flex items-center space-x-1">
            <Cpu className="w-3.5 h-3.5 text-cyan-400 font-mono" />
            <span>Pixhawk holybro SITL</span>
          </div>
        </div>

        <div className="bg-[#0b0f19] p-5 rounded border border-slate-900 relative">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Couverture NDVI Verger</p>
          <p className="text-2xl font-extrabold text-emerald-400 mt-2 font-mono">
            88.2% <span className="text-xs text-slate-400 font-semibold uppercase">NDVI</span>
          </p>
          <div className="mt-2 text-[10px] text-slate-400 flex items-center space-x-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Diagnostics favorables</span>
          </div>
        </div>

        <div className="bg-[#0b0f19] p-5 rounded border border-slate-900 relative">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Analyses de Sol</p>
          <p className="text-2xl font-extrabold text-white mt-2 font-mono">
            {missions.length > 0 ? missions.length : 4} <span className="text-xs font-semibold text-slate-400">missions</span>
          </p>
          <div className="mt-2 text-[10px] text-cyan-400 flex items-center space-x-1">
            <Database className="w-3.5 h-3.5" />
            <span>Post-analyses stockées</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#0b0f19] p-5 rounded border border-slate-900 lg:col-span-2 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-white">Évaluation Chronologique de Vigueur Végétale</h3>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={[
                  { name: 'Mars 26', ndvi: 91, stress: 3 },
                  { name: 'Avril 26', ndvi: 88, stress: 4 },
                  { name: 'Mai 26', ndvi: 82, stress: 7 },
                  { name: 'Juin 26', ndvi: 85, stress: 2 }
                ]}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorNdvi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} domain={[70, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0b0f19', borderColor: '#1e293b', color: '#fff' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Area type="monotone" dataKey="ndvi" stroke="#10b981" fillOpacity={1} fill="url(#colorNdvi)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0b0f19] p-5 rounded border border-slate-900 space-y-4 text-xs">
          <h3 className="text-xs font-black uppercase tracking-wider text-white">Alertes phytosanitaires actives</h3>
          
          <div className="space-y-2.5">
            <div className="p-3 bg-[#181111] rounded border border-red-950 flex items-start space-x-2.5">
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white uppercase tracking-wider text-[10px]">Stress Hydrique Confirmé</p>
                <p className="text-slate-400 text-[11px] mt-1">Parcelle Nord Sfax - oliviers de catégorie A souffrant de sécheresse localisée.</p>
                <span className="block mt-1 font-mono text-[8px] text-red-400">PRIORITÉ ÉLEVÉE</span>
              </div>
            </div>

            <div className="p-3 bg-[#1c1611] rounded border border-amber-950 flex items-start space-x-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white uppercase tracking-wider text-[10px]">Œil de Paon Détecté</p>
                <p className="text-slate-400 text-[11px] mt-1">Parcelle Sud - spores fongiques repérés sur l'orthomosaïque NDVI.</p>
                <span className="block mt-1 font-mono text-[8px] text-amber-400">PRIORITÉ MOYENNE</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. FLIGHT COMPOSER & PLANNING TAB (PLANIFIER)
// ============================================================================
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
}

export function PlanningTab({
  fields,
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
  setComposerSpeed
}: PlanningTabProps) {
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
                    }}
                    className="bg-slate-900 border border-slate-800 text-slate-400 font-black uppercase rounded p-1.5 flex-1 cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2 max-h-32 overflow-y-auto">
              {fields.map(f => (
                <div 
                  key={f.id}
                  onClick={() => setSelectedField(f)}
                  className={`p-2 rounded border cursor-pointer font-mono text-[10px] transition-all flex justify-between items-center ${selectedField?.id === f.id ? 'bg-[#121c2d] border-cyan-500 text-cyan-400' : 'bg-[#06090f] border-slate-900 text-slate-400 hover:border-slate-800'}`}
                >
                  <span className="font-bold">{f.name}</span>
                  <span className="text-[9px] text-slate-500 font-normal">{f.area_ha.toFixed(1)} ha</span>
                </div>
              ))}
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

// ============================================================================
// 4. HISTORIQUE & POST-ANALYSIS VIEW (HISTORIQUE)
// ============================================================================
interface HistoryTabProps {
  missions: Mission[];
  handleConsultResult: (id: string) => void;
  inspectionResult: Result | null;
  setInspectionResult: (res: Result | null) => void;
}

export function HistoryTab({
  missions,
  handleConsultResult,
  inspectionResult,
  setInspectionResult
}: HistoryTabProps) {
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
              <th className="p-4">Vecteur Aérien</th>
              <th className="p-4">GSD & Paramètres</th>
              <th className="p-4">Résultat de Vol</th>
              <th className="p-4 text-center">Post-Analyse</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900 font-mono text-[11px]">
            {missions.length > 0 ? (
              missions.map(m => (
                <tr key={m.id} className="hover:bg-[#070b13] transition">
                  <td className="p-4 text-slate-300 font-bold">{new Date(m.created_at).toLocaleDateString()}</td>
                  <td className="p-4 uppercase text-white font-sans font-extrabold">{m.type.replace('_', ' ')}</td>
                  <td className="p-4 text-slate-400 font-sans">Holybro Pixhawk X500</td>
                  <td className="p-4 text-slate-300">Hauteur: {m.params.altitude}m / Recouvrement: {m.params.overlap}%</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-950/40 text-[#10b981] border border-emerald-950">
                      COMPLÉTÉ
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
              ))
            ) : (
              <tr>
                <td className="p-4 text-slate-300 font-bold">{new Date().toLocaleDateString()}</td>
                <td className="p-4 uppercase text-white font-sans font-extrabold">Olive Orchard Survey</td>
                <td className="p-4 text-slate-400 font-sans">Holybro Alpha-1 Pixhawk</td>
                <td className="p-4 text-slate-300 font-bold">Hauteur: 45m / Recouvrement: 75%</td>
                <td className="p-4">
                  <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-950/40 text-[#10b981] border border-emerald-950">
                    COMPLÉTÉ
                  </span>
                </td>
                <td className="p-4 text-center">
                  <button 
                    onClick={() => handleConsultResult('dummy')}
                    className="bg-[#1e293b] hover:bg-cyan-600 hover:text-black text-slate-300 font-bold px-3 py-1.5 rounded uppercase text-[9px] font-sans transition-all cursor-pointer"
                  >
                    Consulter les résultats
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {inspectionResult && (
        <div className="p-5 bg-[#0b0f19] rounded border border-cyan-500/40 space-y-5 text-xs font-mono">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
            <div>
              <h4 className="text-white font-black text-sm uppercase font-sans">Analyse d'échantillons d'anomalies (M3 + M4)</h4>
              <p className="text-slate-500 text-[10px] mt-0.5">Indices de chlorophylle par pixel orthomosaïque WebODM.</p>
            </div>
            <button 
              onClick={() => setInspectionResult(null)}
              className="text-slate-400 hover:text-white uppercase font-black text-[10px]"
            >
              CLOSE DIAGNOSTIC ✕
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="space-y-3">
              <div className="p-3 bg-[#06080d] rounded border border-slate-900">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Coefficient de vigueur NDVI global</span>
                <span className="text-2xl font-black text-emerald-400">{inspectionResult.metrics.healthy_pct}% sains</span>
              </div>
              <div className="p-3 bg-[#06080d] rounded border border-slate-900">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Signatures de parasites détectées</span>
                <span className="text-2xl font-black text-red-400">{inspectionResult.metrics.diseased_pct}% infectés</span>
              </div>
              <div className="p-3 bg-[#06080d] rounded border border-slate-900">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Arbres recensés</span>
                <span className="text-lg font-bold text-white">{inspectionResult.metrics.tree_count} vergers</span>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="bg-[#0a0f19] p-4 rounded border border-cyan-500/10 space-y-3">
                <div className="flex items-center space-x-1.5 text-cyan-400">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Conseils d'intervention agronomique par IA</span>
                </div>
                <div className="space-y-2.5 text-[11px] text-slate-300 font-sans leading-relaxed">
                  {inspectionResult.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start space-x-2">
                      <span className="bg-cyan-950/60 text-cyan-400 font-mono text-[9px] w-4 h-4 rounded-full flex items-center justify-center shrink-0 font-black mt-0.5 font-sans">
                        {i + 1}
                      </span>
                      <p>{rec}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded border border-slate-900">
                <span className="text-[8px] text-slate-500 uppercase tracking-widest block mb-1">Visualiseur d'infestation (NDVI Stress Profile)</span>
                <div className="h-32 bg-[#0d160c] rounded relative overflow-hidden flex items-center justify-center">
                  <div className="absolute top-4 left-1/4 w-12 h-12 bg-red-600/35 rounded-full filter blur-xl animate-pulse"></div>
                  <div className="absolute bottom-6 right-1/3 w-16 h-16 bg-emerald-600/20 rounded-full filter blur-lg"></div>
                  <span className="absolute bottom-2 text-[8px] uppercase tracking-wide text-center text-slate-400">
                    (Rouge = Stress de canopée critique / Vert = NDVI optimal)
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

// ============================================================================
// 5. PARAMÈTRES TUNING VIEW (PARAMÈTRES)
// ============================================================================
interface ParamsTabProps {
  fcParams: any[];
  setFcParams: (params: any[]) => void;
  selectedParamCategory: string;
  setSelectedParamCategory: (cat: string) => void;
  searchParamQuery: string;
  setSearchParamQuery: (q: string) => void;
}

export function ParamsTab({
  fcParams,
  setFcParams,
  selectedParamCategory,
  setSelectedParamCategory,
  searchParamQuery,
  setSearchParamQuery
}: ParamsTabProps) {
  return (
    <div className="flex-1 grid grid-cols-1 xl:grid-cols-4 gap-0 bg-[#070b13] overflow-hidden">
      {/* Left Category button rows */}
      <div className="p-4 border-r border-slate-900 space-y-1.5 overflow-y-auto max-h-full">
        <span className="text-[8px] text-slate-500 font-black tracking-widest uppercase block mb-2 px-1">Groupes Pixhawk</span>
        {['Tous', 'AHRS', 'ARMING', 'ARSPD', 'ATC', 'BATT', 'CAM'].map(cat => (
          <button 
            key={cat}
            onClick={() => setSelectedParamCategory(cat)}
            className={`w-full text-left p-2.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider transition cursor-pointer flex justify-between items-center ${selectedParamCategory === cat ? 'bg-[#121c2d] text-cyan-400 border-l-2 border-cyan-500' : 'text-slate-400 hover:bg-slate-950'}`}
          >
            <span>{cat}</span>
            <span className="text-[8px] opacity-40 font-normal">➔</span>
          </button>
        ))}
      </div>

      {/* Right central grid parameter list */}
      <div className="xl:col-span-3 p-4 flex flex-col justify-between overflow-y-auto h-full space-y-4">
        <div className="space-y-3 flex-1 flex flex-col overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900 pb-3">
            <div className="relative text-xs flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input 
                type="text" 
                placeholder="Rechercher des paramètres de vol (ex : AHRS_EKF)..."
                value={searchParamQuery}
                onChange={e => setSearchParamQuery(e.target.value)}
                className="bg-[#06080c] border border-slate-800 rounded pl-9 pr-3 py-2 text-white focus:outline-none w-full sm:max-w-md font-mono text-[10px]"
              />
            </div>

            <button 
              onClick={() => alert("Station Sol AGRI-OWL: paramètres de contrôle du drone SITL flashés avec succès.")}
              className="bg-cyan-600 hover:bg-cyan-500 text-black px-3 py-2 rounded text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer font-sans"
            >
              Enregistrer dans le FC
            </button>
          </div>

          <div className="overflow-y-auto flex-1 text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-950 text-slate-500 uppercase tracking-widest font-black text-[8px] font-mono">
                  <th className="p-3">CLÉ PARAMÈTRE</th>
                  <th className="p-3 text-center">VALEUR ACQUISE</th>
                  <th className="p-3">LIMITES MINI/MAX</th>
                  <th className="p-3">DÉFINITION COMPENSATOIRE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-mono text-[11px] text-slate-300">
                {fcParams
                  .filter(p => {
                    const matchCat = selectedParamCategory === 'Tous' || p.category === selectedParamCategory;
                    const matchQuery = p.name.toLowerCase().includes(searchParamQuery.toLowerCase()) || p.desc.toLowerCase().includes(searchParamQuery.toLowerCase());
                    return matchCat && matchQuery;
                  })
                  .map(item => (
                    <tr key={item.name} className="hover:bg-[#0b0c15] transition">
                      <td className="p-3 font-bold text-white text-[11px]">{item.name}</td>
                      <td className="p-3 text-center">
                        <input 
                          type="text"
                          value={item.value}
                          onChange={(e) => {
                            const next = [...fcParams];
                            const found = next.find(x => x.name === item.name);
                            if (found) found.value = e.target.value;
                            setFcParams(next);
                          }}
                          className="bg-[#05070a] border border-slate-800 rounded px-2 py-1 font-mono text-cyan-400 text-xs w-20 text-center focus:outline-none focus:border-cyan-500"
                        />
                      </td>
                      <td className="p-3 text-slate-500 text-[10px]">{item.range}</td>
                      <td className="p-3 text-slate-400 font-sans leading-relaxed text-[11px]">{item.desc}</td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
