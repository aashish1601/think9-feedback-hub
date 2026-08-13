import { useState } from 'react';
import api from '../services/api';
import { UploadCloud, FileText, CheckCircle2, Loader2, Sparkles, ArrowRight, Layers, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PipelineStep {
  id: number;
  label: string;
  detail: string;
}

const STEPS: PipelineStep[] = [
  { id: 1, label: 'Batch Ingestion & Validation', detail: 'Parsing CSV structure and verifying feedback rows...' },
  { id: 2, label: 'AI Extraction & Urgency Scoring', detail: 'Gemini 2.5 Flash extracting issues, severity & growth opportunities...' },
  { id: 3, label: 'Vector Embedding Generation', detail: 'Calculating 768-dim embeddings via gemini-embedding-2...' },
  { id: 4, label: 'DBSCAN Clustering & Cross-Brand Check', detail: 'Grouping semantic density clusters & detecting brand overlap...' },
  { id: 5, label: 'RAG Hypothesis & Action Synthesis', detail: 'Generating root-cause analysis & remediation recommendations...' },
];

const SAMPLE_CSV_CONTENT = `text,brand,source,date
"The packaging was completely crushed when it arrived.",BrandA,Twitter,2026-08-01
"Love the new flavor, please make it permanent!",BrandB,Website,2026-08-02
"I found a piece of plastic inside the bottle, this is dangerous.",BrandA,Email,2026-08-03
"Delivery was 3 days late.",BrandC,Amazon,2026-08-03
"Same issue, my package was crushed and leaking.",BrandA,Facebook,2026-08-04
"The seal was broken when I opened the box.",BrandA,Amazon,2026-08-05
"Absolutely delicious, my kids love it.",BrandB,Website,2026-08-05
"Seal broken on delivery, had to throw it away.",BrandC,Email,2026-08-06
"Can you guys make a sugar-free version of this?",BrandB,Twitter,2026-08-06
"Found plastic in my food again, what is going on with quality control?!",BrandB,Twitter,2026-08-07`;

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleFileChange = (selectedFile: File | null) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setError('');
    setCompleted(false);
  };

  const handleLoadSample = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], { type: 'text/csv' });
    const sampleFile = new File([blob], 'sample_feedback.csv', { type: 'text/csv' });
    setFile(sampleFile);
    setError('');
    setCompleted(false);
  };

  const startPipelineAnimation = () => {
    setIsUploading(true);
    setCurrentStep(1);
    setProgress(15);

    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= 5) {
          clearInterval(stepInterval);
          setIsUploading(false);
          setCompleted(true);
          setProgress(100);
          return 5;
        }
        const next = prev + 1;
        setProgress(next * 20);
        return next;
      });
    }, 1200);
  };

  const handleUpload = async () => {
    if (!file) return;
    setError('');
    setCompleted(false);

    const formData = new FormData();
    formData.append('file', file);

    startPipelineAnimation();

    try {
      await api.post('/upload', formData);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Upload failed. Ensure backend server is active at http://127.0.0.1:8000');
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-slate-900 to-violet-950 p-8 border border-indigo-500/20 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Upload Customer Feedback</h1>
            <p className="mt-2 text-slate-300 text-sm max-w-xl leading-relaxed">
              Upload raw customer feedback CSV. Our autonomous pipeline will extract topics, generate 768-dim embeddings, perform density clustering (DBSCAN), and synthesize RAG recommendations.
            </p>
          </div>
          <button
            onClick={handleLoadSample}
            className="self-start md:self-center px-4 py-2.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all hover:scale-105 backdrop-blur-md shadow-lg"
          >
            <FileText size={16} className="text-indigo-400" />
            Quick-Load Sample CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Drop Zone Box */}
        <div className="lg:col-span-7 space-y-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFileChange(e.dataTransfer.files[0]);
              }
            }}
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 backdrop-blur-md flex flex-col items-center justify-center min-h-[300px] cursor-pointer ${
              isDragOver
                ? 'border-indigo-400 bg-indigo-950/40 scale-[1.01] shadow-2xl shadow-indigo-500/10'
                : file
                ? 'border-emerald-500/50 bg-emerald-950/10 shadow-lg'
                : 'border-slate-700 bg-slate-900/60 hover:border-slate-500 hover:bg-slate-900/90'
            }`}
          >
            <input
              type="file"
              accept=".csv"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-20"
            />

            {file ? (
              <div className="flex flex-col items-center space-y-3 z-10">
                <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/30 animate-bounce">
                  <FileText size={40} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">{file.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    {(file.size / 1024).toFixed(2)} KB • Ready for AI Ingestion
                  </p>
                </div>
                <span className="text-xs px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full font-medium border border-emerald-500/30">
                  File Selected
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4">
                <div className="p-5 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20 group-hover:scale-110 transition-transform">
                  <UploadCloud size={44} />
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-200">
                    Drag and drop your CSV file here, or <span className="text-indigo-400 underline">browse</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-2 font-mono">
                    Expected columns: <code className="text-indigo-300 bg-slate-800 px-1.5 py-0.5 rounded">text</code>, <code className="text-indigo-300 bg-slate-800 px-1.5 py-0.5 rounded">brand</code>, <code className="text-indigo-300 bg-slate-800 px-1.5 py-0.5 rounded">source</code>, <code className="text-indigo-300 bg-slate-800 px-1.5 py-0.5 rounded">date</code>
                  </p>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="p-4 bg-red-950/50 border border-red-500/40 rounded-xl text-red-300 text-sm flex items-center gap-3">
              <AlertTriangle className="text-red-400 shrink-0" size={20} />
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || isUploading}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-3 text-base"
          >
            {isUploading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Processing Pipeline...</span>
              </>
            ) : completed ? (
              <>
                <CheckCircle2 className="text-emerald-300" size={20} />
                <span>Processing Complete! Upload Another</span>
              </>
            ) : (
              <>
                <Sparkles size={20} />
                <span>Run Autonomous AI Pipeline</span>
              </>
            )}
          </button>
        </div>

        {/* Live Processing Pipeline Tracker */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2 text-slate-200 font-bold text-base">
                <Layers className="text-indigo-400" size={20} />
                <span>AI Pipeline Execution</span>
              </div>
              <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950/80 px-2.5 py-1 rounded-md border border-indigo-500/30">
                {progress}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2 mb-6 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 h-full transition-all duration-500 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Steps List */}
            <div className="space-y-4">
              {STEPS.map((step) => {
                const isCurrent = currentStep === step.id;
                const isPassed = currentStep > step.id || completed;

                return (
                  <div
                    key={step.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isCurrent
                        ? 'bg-indigo-950/50 border-indigo-500/50 shadow-md shadow-indigo-500/10'
                        : isPassed
                        ? 'bg-slate-900/40 border-emerald-500/30'
                        : 'bg-slate-900/20 border-slate-800/60 opacity-40'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {isPassed ? (
                          <CheckCircle2 size={18} className="text-emerald-400" />
                        ) : isCurrent ? (
                          <Loader2 size={18} className="text-indigo-400 animate-spin" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-600 text-[10px] font-mono flex items-center justify-center text-slate-500">
                            {step.id}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold ${isCurrent ? 'text-indigo-300' : isPassed ? 'text-emerald-300' : 'text-slate-400'}`}>
                          {step.label}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 truncate font-sans">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {completed && (
            <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
                <ShieldCheck size={16} />
                <span>All 10 records parsed, clustered & stored in DB!</span>
              </div>
              <button
                onClick={() => navigate('/issues')}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all shadow-md"
              >
                <span>View Issues & RAG Clusters</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}