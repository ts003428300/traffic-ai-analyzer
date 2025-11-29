import React from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const models = [
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', desc: '最強大的通用模型，分析最精準' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', desc: '速度最快，適合快速檢視' },
    { id: 'gemini-2.0-pro-exp-02-05', name: 'Gemini 2.0 Pro (Exp)', desc: '最新實驗性模型，能力更強' },
    { id: 'gemini-3-pro-preview', name: 'Gemini 3.0 Pro (Preview)', desc: '未來世代預覽版' },
];

export function ModelSelector({ selectedModel, onSelect }) {
    return (
        <div className="relative inline-block w-full md:w-72">
            <label className="flex items-center gap-2 text-sm font-medium text-blue-400 mb-2">
                <Sparkles size={14} />
                選擇 AI 模型
            </label>
            <div className="relative group">
                <select
                    value={selectedModel}
                    onChange={(e) => onSelect(e.target.value)}
                    className="block w-full appearance-none bg-slate-900 border border-slate-700 hover:border-blue-500/50 px-4 py-3 pr-10 rounded-xl shadow-lg leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-white transition-all duration-300 font-medium"
                >
                    {models.map((model) => (
                        <option key={model.id} value={model.id}>
                            {model.name}
                        </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 group-hover:text-blue-400 transition-colors">
                    <ChevronDown size={18} />
                </div>
            </div>
            <motion.p
                key={selectedModel}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-slate-500 mt-2 pl-1"
            >
                {models.find(m => m.id === selectedModel)?.description}
            </motion.p>
        </div>
    );
}
