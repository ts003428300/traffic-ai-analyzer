import React from 'react';
import { UploadCloud, FileVideo } from 'lucide-react';
import { motion } from 'framer-motion';

export function VideoUploader({ onUpload, isUploading }) {
    const handleDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onUpload(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            onUpload(e.target.files[0]);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl mx-auto"
        >
            <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="relative group cursor-pointer"
            >
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-violet-600 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative bg-slate-900 ring-1 ring-slate-800 rounded-2xl p-12 flex flex-col items-center justify-center text-center hover:bg-slate-800/50 transition-all duration-300">
                    <input
                        type="file"
                        accept="video/*"
                        onChange={handleChange}
                        className="hidden"
                        id="video-upload"
                        disabled={isUploading}
                    />
                    <label htmlFor="video-upload" className="cursor-pointer flex flex-col items-center w-full h-full">
                        <motion.div
                            animate={{ y: [0, -8, 0] }}
                            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                            className="bg-blue-500/10 p-5 rounded-full mb-5 ring-1 ring-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.2)]"
                        >
                            <UploadCloud size={48} className="text-blue-400" />
                        </motion.div>

                        <h3 className="text-xl font-bold text-white mb-2 tracking-tight">
                            {isUploading ? '正在上傳影片...' : '上傳行車記錄器影片'}
                        </h3>

                        <p className="text-slate-400 max-w-md text-base mb-6">
                            將影片拖曳至此，或點擊以瀏覽檔案<br />
                            <span className="text-xs text-slate-500 mt-1.5 block">支援 MP4, MOV, TS 格式</span>
                        </p>

                        {!isUploading && (
                            <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700">
                                <FileVideo size={16} />
                                <span>最大支援 500MB</span>
                            </div>
                        )}
                    </label>
                </div>
            </div>
        </motion.div>
    );
}
