import React from 'react';
import { Search } from 'lucide-react';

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