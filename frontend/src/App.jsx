import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { VideoUploader } from './components/VideoUploader';
import { Dashboard } from './components/Dashboard';
import { ModelSelector } from './components/ModelSelector';
import { ApiKeySetup } from './components/ApiKeySetup';
import { Loader2, ShieldCheck, Zap, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud } from 'lucide-react'; // Added this import for the new UI

const API_URL = 'http://localhost:8000';

function App() {
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, analyzing, done
  const [violations, setViolations] = useState([]);
  const [selectedModel, setSelectedModel] = useState('gemini-3-pro-preview');
  const [uploadedFilename, setUploadedFilename] = useState(null);
  const [isApiKeyConfigured, setIsApiKeyConfigured] = useState(true); // Default true to avoid flash, check on mount
  const [isCheckingKey, setIsCheckingKey] = useState(true);
  const [isGeneratingPackage, setIsGeneratingPackage] = useState(false);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    try {
      const res = await axios.get(`${API_URL}/api-key-status`);
      setIsApiKeyConfigured(res.data.configured);
    } catch (err) {
      console.error("Failed to check API key status", err);
      // Assume configured or handle error appropriately, but for now let's assume false if we can't reach backend
      setIsApiKeyConfigured(false);
    } finally {
      setIsCheckingKey(false);
    }
  };

  const handleUpload = async (file) => {
    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));
    setStatus('uploading');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${API_URL}/upload`, formData);
      setUploadedFilename(res.data.filename);

      // Auto start analysis
      handleAnalyze(res.data.filename);
    } catch (err) {
      console.error(err);
      setStatus('idle');
      alert('上傳失敗，請重試');
    }
  };

  const handleAnalyze = async (filename) => {
    setStatus('analyzing');
    const formData = new FormData();
    formData.append('video_filename', filename);
    formData.append('model_id', selectedModel);

    try {
      const res = await axios.post(`${API_URL}/analyze`, formData);
      setViolations(res.data.violations);
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('idle');
      alert('AI 分析失敗，請檢查 API Key 或重試');
    }
  };

  const handleGeneratePackage = async (violation) => {
    setIsGeneratingPackage(true);
    const formData = new FormData();
    formData.append('video_filename', uploadedFilename);
    formData.append('violation_data', JSON.stringify(violation));

    try {
      const res = await axios.post(`${API_URL}/generate-package`, formData, {
        responseType: 'blob',
      });

      // Trigger download
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `evidence_package_${Date.now()}.zip`);
      document.body.appendChild(link);
      link.click();

      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('懶人包產生失敗，請確認後端 FFmpeg 是否正常');
    } finally {
      setIsGeneratingPackage(false);
    }
  };

  if (isCheckingKey) {
    return (
      <div className="min-h-screen bg-[#050B14] flex items-center justify-center">
        <Loader2 className="animate-spin text-cyan-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050B14] text-white selection:bg-cyan-500/30 font-sans">
      {!isApiKeyConfigured && (
        <ApiKeySetup onConfigured={() => setIsApiKeyConfigured(true)} />
      )}

      {/* Background Gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[150px]" />
        <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] bg-violet-500/5 rounded-full blur-[120px]" />
      </div>

      <header className="relative z-10 border-b border-white/5 bg-black/40 backdrop-blur-xl sticky top-0">
        <div className="max-w-[1800px] mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => window.location.reload()}>
            <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-2.5 rounded-xl shadow-lg shadow-cyan-900/20 ring-1 ring-white/10">
              <ShieldCheck size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
                Traffic AI Analyzer
              </h1>
              <p className="text-cyan-500/80 text-xs font-bold tracking-widest uppercase">
                AI 交通違規自動分析系統
              </p>
            </div>
          </div>

          {status === 'idle' && (
            <ModelSelector selectedModel={selectedModel} onSelect={setSelectedModel} />
          )}

          {status === 'done' && (
            <button
              onClick={() => {
                setVideoFile(null);
                setStatus('idle');
                setViolations([]);
              }}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-all border border-white/5"
            >
              分析新影片
            </button>
          )}
        </div>
      </header>

      <main className="relative z-10 max-w-[1800px] mx-auto p-6">
        <AnimatePresence mode="wait">
          {status === 'idle' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-[10vh] flex flex-col items-center"
            >
              <div className="mb-12 text-center max-w-3xl">
                <h2 className="text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500 tracking-tight">
                  讓 AI 成為你的<br />
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">交通違規剋星</span>
                </h2>
                <p className="text-xl text-slate-400 leading-relaxed">
                  上傳行車記錄器影片，AI 自動分析違規事件、辨識車牌、估算罰金，<br />
                  並一鍵生成檢舉所需的影片與文案。
                </p>
              </div>
              <VideoUploader onUpload={handleUpload} isUploading={false} />
            </motion.div>
          )}

          {(status === 'uploading' || status === 'analyzing') && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-[60vh]"
            >
              <div className="relative w-16 h-16 mb-6">
                <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-xl animate-pulse" />
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="6" />
                  <motion.circle
                    cx="50" cy="50" r="45" fill="none" stroke="#06b6d4" strokeWidth="6"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: status === 'uploading' ? 0.3 : 0.8 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  {status === 'uploading' ? (
                    <UploadCloud size={24} className="text-cyan-400" />
                  ) : (
                    <Zap size={24} className="text-yellow-400" />
                  )}
                </div>
              </div>

              <h2 className="text-3xl font-bold mb-3 text-white tracking-tight">
                {status === 'uploading' ? '正在上傳影片...' : 'AI 正在深度分析中...'}
              </h2>

              <div className="flex flex-col items-center gap-2 text-slate-400 text-base">
                {status === 'uploading' ? (
                  <p>請勿關閉視窗，這可能需要一點時間</p>
                ) : (
                  <>
                    <p>正在識別違規行為、車牌與路標</p>
                    <div className="flex items-center gap-2 mt-3 px-3 py-1.5 bg-slate-900/50 rounded-full border border-slate-700/50 text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      使用模型: <span className="text-cyan-400 font-mono font-bold">{selectedModel}</span>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}

          {status === 'done' && (
            <Dashboard
              videoFile={videoFile}
              videoUrl={videoUrl}
              violations={violations}
              onGeneratePackage={handleGeneratePackage}
              isGeneratingPackage={isGeneratingPackage}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
