import React from 'react';
import { TargetModel } from '../types';
import { Settings2, Zap, Palette, Aperture, Cpu } from 'lucide-react';

interface ModelSelectorProps {
  selectedModel: TargetModel;
  onSelect: (model: TargetModel) => void;
}

const models = [
  { id: TargetModel.FLUX, icon: Zap, color: 'text-yellow-400', label: 'Flux' },
  { id: TargetModel.MIDJOURNEY, icon: Palette, color: 'text-purple-400', label: 'Midjourney' },
  { id: TargetModel.JIMENG, icon: Aperture, color: 'text-pink-400', label: '即梦 (Jimeng)' },
  { id: TargetModel.QWEN, icon: Cpu, color: 'text-blue-400', label: '通义万相 (Qwen)' },
];

export const ModelSelector: React.FC<ModelSelectorProps> = ({ selectedModel, onSelect }) => {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3 text-gray-300">
        <Settings2 className="w-4 h-4" />
        <span className="text-sm font-medium uppercase tracking-wider">目标模型优化 (Target Model)</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {models.map((m) => (
          <button
            key={m.id}
            onClick={() => onSelect(m.id)}
            className={`
              relative flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-200
              ${selectedModel === m.id 
                ? 'bg-gray-800 border-indigo-500 ring-1 ring-indigo-500/50 shadow-lg shadow-indigo-900/20' 
                : 'bg-gray-900/50 border-gray-700 hover:bg-gray-800 hover:border-gray-600'
              }
            `}
          >
            <m.icon className={`w-6 h-6 mb-2 ${m.color}`} />
            <span className={`text-sm font-medium ${selectedModel === m.id ? 'text-white' : 'text-gray-400'}`}>
              {m.label}
            </span>
            {selectedModel === m.id && (
              <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};