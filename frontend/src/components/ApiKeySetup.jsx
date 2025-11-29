import React, { useState } from 'react';
import axios from 'axios';
import { Key, ExternalLink, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const API_URL = 'http://localhost:8000';

export function ApiKeySetup({ onConfigured }) {
    const [apiKey, setApiKey] = useState('');
    const [status, setStatus] = useState('idle'); // idle, saving, success, error
    const [errorMsg, setErrorMsg] = useState('');

    const handleSave = async () => {
        if (!apiKey.trim()) return;

        setStatus('saving');
        try {
            await axios.post(`${API_URL}/set-api-key`, { api_key: apiKey });
            setStatus('success');
            setTimeout(() => {
                onConfigured();
            }, 1500);
        } catch (err) {
            console.error(err);
            setStatus('error');
            setErrorMsg('儲存失敗，請檢查後端連線');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#0B1120] border border-slate-700 rounded-2xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
            >
                {/* Background Glow */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-600" />
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-slate-800 rounded-xl ring-1 ring-white/10">
                            <Key className="text-cyan-400" size={24} />
                        </div>
                        <h2 className="text-2xl font-bold text-white">設定 API Key</h2>
                    </div>

                    <p className="text-slate-400 mb-6 leading-relaxed">
                        為了使用 AI 分析功能，您需要提供 Google Gemini 的 API Key。
                        <br />
                        <span className="text-xs text-slate-500">您的 Key 只會儲存在本地端，不會上傳至任何第三方伺服器。</span>
                    </p>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Google API Key</label>
                            <input
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="AIzaSy..."
                                className="w-full bg-black/30 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all outline-none font-mono"
                            />
                        </div>

                        {status === 'error' && (
                            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                                <AlertCircle size={16} />
                                {errorMsg}
                            </div>
                        )}

                        {status === 'success' && (
                            <div className="flex items-center gap-2 text-green-400 text-sm bg-green-500/10 p-3 rounded-lg border border-green-500/20">
                                <CheckCircle2 size={16} />
                                設定成功！正在進入系統...
                            </div>
                        )}

                        <button
                            onClick={handleSave}
                            disabled={status === 'saving' || status === 'success' || !apiKey.trim()}
                            className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-cyan-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {status === 'saving' ? '儲存中...' : '開始使用'}
                        </button>

                        <div className="pt-4 border-t border-white/5">
                            <a
                                href="https://aistudio.google.com/app/apikey"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors group"
                            >
                                <ExternalLink size={14} className="group-hover:scale-110 transition-transform" />
                                如何取得 API Key?
                            </a>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
