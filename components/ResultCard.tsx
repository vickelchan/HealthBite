
import React from 'react';
import { FoodItemAnalysis, HealthStatus } from '../types';
import { HealthBadge } from './HealthBadge';
import { AlertTriangle, CheckCircle2, Flame, Hash } from 'lucide-react';

interface ResultCardProps {
  item: FoodItemAnalysis;
}

export const ResultCard: React.FC<ResultCardProps> = ({ item }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow duration-200">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-black text-slate-800 text-lg leading-tight">{item.name}</h3>
          <div className="flex flex-wrap gap-2 mt-1.5">
            {item.nutrientValue && (
              <div className="flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg text-xs font-black">
                <Hash size={12} />
                {item.nutrientValue}
              </div>
            )}
            {item.calories !== undefined && (
              <div className="flex items-center gap-1 bg-orange-50 text-orange-600 px-2 py-0.5 rounded-lg text-xs font-black">
                <Flame size={12} />
                {item.calories} kcal
              </div>
            )}
          </div>
        </div>
        <div className="ml-4">
          <HealthBadge status={item.recommendation} />
        </div>
      </div>
      
      <p className="text-slate-600 text-sm mb-4 leading-relaxed font-medium">
        {item.analysis}
      </p>

      {item.proTips && (
        <div className={`mb-4 p-4 rounded-2xl border flex items-start gap-3 text-sm font-medium ${
          item.recommendation === HealthStatus.AVOID 
          ? 'bg-amber-50 border-amber-100 text-amber-800' 
          : 'bg-emerald-50 border-emerald-100 text-emerald-800'
        }`}>
          {item.recommendation === HealthStatus.AVOID ? (
            <AlertTriangle size={20} className="shrink-0 mt-0.5 text-amber-500" />
          ) : (
            <CheckCircle2 size={20} className="shrink-0 mt-0.5 text-emerald-500" />
          )}
          <div>
            <span className="font-black block mb-1">專家建議撇步：</span>
            {item.proTips}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {item.reasons?.map((reason, idx) => (
          <div key={idx} className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full text-[10px] text-slate-500 font-black uppercase tracking-wider">
            <div className={`w-1.5 h-1.5 rounded-full ${
              item.recommendation === HealthStatus.AVOID ? 'bg-red-400' : 'bg-emerald-400'
            }`} />
            {reason}
          </div>
        ))}
      </div>
    </div>
  );
};
