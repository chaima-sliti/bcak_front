import React from 'react';
import { Activity, MapIcon, Cpu, CheckCircle2, Database, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Field, Mission } from '../../types';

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
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Couverture NDVI Champ</p>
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