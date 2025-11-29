import React, { useState, useRef } from 'react';
import { Play, Pause, AlertTriangle, Download, FileText, Camera, MapPin, DollarSign, Clock, ChevronRight, MousePointerClick, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function Dashboard({ videoFile, videoUrl, violations, onGeneratePackage, isGeneratingPackage }) {
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [selectedViolation, setSelectedViolation] = useState(null);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const jumpToTime = (time) => {
        if (videoRef.current) {
            videoRef.current.currentTime = time;
            videoRef.current.play();
            setIsPlaying(true);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    const handleSeek = (e) => {
        if (videoRef.current) {
            const progressBar = e.currentTarget;
            const rect = progressBar.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const percentage = x / rect.width;
            const newTime = percentage * videoRef.current.duration;
            videoRef.current.currentTime = newTime;
            setCurrentTime(newTime);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-140px)]">
            {/* Left: Video Player & Details */}
            <div className="lg:col-span-8 flex flex-col gap-6 h-full overflow-y-auto pr-2 custom-scrollbar">
                {/* Video Player */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative bg-black rounded-2xl overflow-hidden shadow-2xl ring-1 ring-slate-800 group"
                >
                    <video
                        ref={videoRef}
                        src={videoUrl}
                        className="w-full aspect-video object-contain bg-black"
                        onTimeUpdate={handleTimeUpdate}
                        onEnded={() => setIsPlaying(false)}
                    />

                    {/* Controls Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="flex items-center gap-6">
                            <button
                                onClick={togglePlay}
                                className="w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 backdrop-blur text-white transition-all transform hover:scale-105"
                            >
                                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                            </button>

                            <div className="flex-1 flex flex-col gap-2">
                                <div
                                    className="relative h-2 bg-white/20 rounded-full cursor-pointer overflow-hidden hover:h-3 transition-all"
                                    onClick={handleSeek}
                                >
                                    <div
                                        className="absolute h-full bg-cyan-500 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                                        style={{ width: `${(currentTime / (videoRef.current?.duration || 1)) * 100}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-xs font-mono text-slate-300">
                                    <span>{currentTime.toFixed(1)}s</span>
                                    <span>{videoRef.current?.duration?.toFixed(1) || '0.0'}s</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Selected Violation Details Panel */}
                <AnimatePresence mode="wait">
                    {selectedViolation ? (
                        <motion.div
                            key={selectedViolation.start_time}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 p-8 rounded-2xl shadow-xl"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                                    <div className="p-2 bg-cyan-500/20 rounded-lg">
                                        <FileText size={24} className="text-cyan-400" />
                                    </div>
                                    違規詳情報告
                                </h3>
                                <button
                                    onClick={() => onGeneratePackage(selectedViolation)}
                                    disabled={isGeneratingPackage}
                                    className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-cyan-900/20 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                >
                                    {isGeneratingPackage ? (
                                        <>
                                            <Loader2 size={20} className="animate-spin" />
                                            打包中...
                                        </>
                                    ) : (
                                        <>
                                            <Download size={20} />
                                            下載檢舉懶人包
                                        </>
                                    )}
                                </button>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                    <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">違規事項</label>
                                    <div className="text-white font-medium">{selectedViolation.type}</div>
                                </div>
                                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                    <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">車牌號碼</label>
                                    <div className="text-yellow-400 font-mono font-bold text-lg tracking-wider">
                                        {selectedViolation.license_plate || '無法辨識'}
                                    </div>
                                </div>
                                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                    <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">預估罰金</label>
                                    <div className="text-green-400 font-bold flex items-center gap-1">
                                        <DollarSign size={14} />
                                        {selectedViolation.fine_estimate}
                                    </div>
                                </div>
                                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                    <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">發生地點</label>
                                    <div className="text-white text-sm truncate" title={selectedViolation.location}>
                                        {selectedViolation.location || '未知'}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                    <FileText size={16} />
                                    檢舉敘述 (AI 自動生成)
                                </label>
                                <div className="relative">
                                    <textarea
                                        className="w-full bg-black/30 border border-slate-700 rounded-xl p-4 text-slate-300 min-h-[120px] focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all resize-none font-light leading-relaxed"
                                        value={selectedViolation.report_text}
                                        readOnly
                                    />
                                    <div className="absolute bottom-4 right-4 text-xs text-slate-600">
                                        可直接複製貼上至檢舉網站
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <div className="h-64 flex flex-col items-center justify-center text-slate-500 bg-slate-900/30 rounded-2xl border border-slate-800 border-dashed">
                            <MousePointerClick size={48} className="mb-4 opacity-50" />
                            <p className="text-lg font-medium">請從右側列表選擇一個違規事件</p>
                            <p className="text-sm opacity-70">點擊事件卡片以查看詳情與下載證據</p>
                        </div>
                    )}
                </AnimatePresence>
            </div>

            {/* Right: Violation List */}
            <div className="lg:col-span-4 bg-slate-900/80 backdrop-blur-md rounded-2xl border border-slate-700/50 flex flex-col overflow-hidden shadow-xl h-full">
                <div className="p-6 border-b border-slate-700/50 bg-slate-900/50">
                    <h2 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-red-500/10 rounded-lg">
                            <AlertTriangle size={20} className="text-red-500" />
                        </div>
                        AI 偵測結果
                        <span className="ml-auto text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full border border-slate-700">
                            {violations.length} 事件
                        </span>
                    </h2>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {violations.map((v, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            onClick={() => {
                                setSelectedViolation(v);
                                jumpToTime(v.start_time);
                            }}
                            className={`group p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 relative overflow-hidden ${selectedViolation === v
                                ? 'bg-cyan-900/20 border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
                                : 'bg-slate-800/40 border-slate-700 hover:bg-slate-800 hover:border-slate-500 hover:shadow-lg'
                                }`}
                        >
                            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${selectedViolation === v ? 'bg-cyan-500' : 'bg-transparent group-hover:bg-slate-500'} transition-colors`} />

                            <div className="pl-4 relative">
                                <div className="flex justify-between items-start mb-3">
                                    <span className={`font-bold text-lg ${selectedViolation === v ? 'text-cyan-400' : 'text-white'}`}>
                                        {v.type}
                                    </span>
                                    <div className="flex items-center gap-1 text-xs font-mono bg-black/40 px-2 py-1 rounded text-slate-300 border border-white/10">
                                        <Clock size={12} />
                                        {v.start_time}s
                                    </div>
                                </div>

                                <p className="text-sm text-slate-400 line-clamp-2 mb-4 font-light leading-relaxed group-hover:text-slate-300">
                                    {v.description}
                                </p>

                                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                                    <div className="flex items-center gap-3 text-xs text-slate-500">
                                        {v.license_plate && (
                                            <div className="flex items-center gap-1.5 text-yellow-500 font-medium bg-yellow-500/10 px-2 py-0.5 rounded">
                                                <div className="w-1.5 h-1.5 bg-current rounded-full" />
                                                <span>{v.license_plate}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className={`text-xs font-medium flex items-center gap-1 ${selectedViolation === v ? 'text-cyan-400' : 'text-slate-500 group-hover:text-cyan-400'} transition-colors`}>
                                        點擊查看 <ChevronRight size={14} />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {violations.length === 0 && (
                        <div className="text-center text-slate-500 py-12 flex flex-col items-center">
                            <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                                <AlertTriangle size={32} className="text-slate-600" />
                            </div>
                            <p>尚未偵測到違規事件</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
