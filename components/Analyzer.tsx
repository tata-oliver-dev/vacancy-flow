import React, { useState } from 'react';
import { analyzeResume } from '../services/gemini';
import { AiAnalysisResult, JobApplication, ApplicationStatus } from '../types';
import { saveApplication } from '../services/storage';
import { BrainCircuit, CheckCircle, AlertTriangle, Briefcase, FileText, ArrowRight, Save, Loader2, UploadCloud, Link as LinkIcon, File } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface AnalyzerProps {
  onSaved: () => void;
}

// Helper for ID generation
const generateId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const Analyzer: React.FC<AnalyzerProps> = ({ onSaved }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [jd, setJd] = useState('');
  
  // File handling
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeBase64, setResumeBase64] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiAnalysisResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setResumeFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Content = base64String.split(',')[1];
        setResumeBase64(base64Content);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!jd || !resumeBase64 || !company || !role) return;
    setLoading(true);
    try {
      const data = await analyzeResume(jd, resumeBase64);
      setResult(data);
      setStep(2);
    } catch (e) {
      alert("Erro ao analisar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!result) return;
    const timestamp = Date.now();
    const newApp: JobApplication = {
      id: generateId(),
      company,
      role,
      jobUrl,
      jobDescription: jd,
      resumeFileName: resumeFile?.name,
      resumeText: "Arquivo PDF Anexado", 
      status: ApplicationStatus.SAVED,
      statusHistory: [{ status: ApplicationStatus.SAVED, timestamp: timestamp }],
      matchScore: result.score,
      scoreHistory: [{ score: result.score, timestamp: timestamp }],
      createdAt: timestamp,
      aiAnalysis: result
    };
    saveApplication(newApp);
    onSaved();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981'; // emerald-500
    if (score >= 50) return '#f59e0b'; // amber-500
    return '#ef4444'; // red-500
  };

  if (step === 1) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-800/50">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <BrainCircuit size={20} />
                </div>
                Nova Análise
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1 ml-[52px]">Preencha os dados da vaga para comparar com seu currículo.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Empresa</label>
                <input
                type="text"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-900 dark:text-white placeholder-slate-400"
                placeholder="Ex: Google"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                />
            </div>
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Cargo</label>
                <input
                type="text"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-900 dark:text-white placeholder-slate-400"
                placeholder="Ex: Senior React Developer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                />
            </div>
            </div>

            <div className="mb-6 space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <LinkIcon size={16} className="text-slate-400" /> Link da Vaga
                </label>
                <input
                type="url"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-900 dark:text-white placeholder-slate-400"
                placeholder="https://linkedin.com/jobs/..."
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Briefcase size={16} className="text-slate-400" /> Descrição da Vaga (JD)
                </label>
                <textarea
                className="w-full h-64 px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 resize-none text-sm transition-all text-slate-900 dark:text-white placeholder-slate-400 leading-relaxed"
                placeholder="Cole aqui a descrição completa da vaga..."
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                />
            </div>
            
            <div className="space-y-2 flex flex-col">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <FileText size={16} className="text-slate-400" /> Seu Currículo (PDF)
                </label>
                <div className="flex-1 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center p-6 text-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-all relative group cursor-pointer">
                    <input 
                        type="file" 
                        accept="application/pdf"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    
                    {resumeFile ? (
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                <File size={32} />
                            </div>
                            <div>
                                <span className="font-semibold text-slate-900 dark:text-white block">{resumeFile.name}</span>
                                <span className="text-xs text-slate-500 dark:text-slate-400">{(resumeFile.size / 1024).toFixed(0)} KB</span>
                            </div>
                            <span className="text-xs bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-full shadow-sm mt-2">Clique para substituir</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-4 transition-transform group-hover:scale-105 duration-300">
                            <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-500">
                                <UploadCloud size={32} />
                            </div>
                            <div>
                                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Arraste seu PDF aqui</span>
                                <span className="text-xs text-slate-400">ou clique para selecionar</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            </div>

            <div className="flex justify-end pt-6 border-t border-slate-100 dark:border-slate-800">
            <button
                onClick={handleAnalyze}
                disabled={loading || !company || !role || !jd || !resumeBase64}
                className={`
                flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-white transition-all shadow-xl shadow-indigo-500/20
                ${loading || !company || !role || !jd || !resumeBase64 
                    ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-600 cursor-not-allowed shadow-none' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-1 active:scale-95'}
                `}
            >
                {loading ? (
                <>
                    <Loader2 className="animate-spin" /> Processando...
                </>
                ) : (
                <>
                    Analisar Compatibilidade <ArrowRight size={20} />
                </>
                )}
            </button>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Resultado da Análise</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Visualize o detalhamento do match com a vaga</p>
        </div>
        <div className="flex gap-3">
            <button
            onClick={() => setStep(1)}
            className="px-5 py-2.5 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
            Voltar
            </button>
            <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-500/30 transition-all hover:-translate-y-0.5 active:scale-95"
            >
            <Save size={18} /> Salvar Resultado
            </button>
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Score Card */}
          <div className="md:col-span-1 bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center transition-colors duration-200">
            <h3 className="text-lg font-bold text-slate-600 dark:text-slate-300 mb-6 uppercase tracking-wider text-xs">Score de Compatibilidade</h3>
            <div className="w-56 h-56 relative mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[{ value: result.score }, { value: 100 - result.score }]}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell fill={getScoreColor(result.score)} />
                    <Cell fill="#f1f5f9" className="dark:fill-slate-800" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className={`text-5xl font-extrabold ${
                    result.score >= 80 ? 'text-emerald-500' : 
                    result.score >= 50 ? 'text-amber-500' : 'text-red-500'
                }`}>{result.score}%</span>
              </div>
            </div>
            <p className="text-center text-sm font-medium text-slate-500 dark:text-slate-400 px-4 leading-relaxed">{result.summary}</p>
          </div>

          {/* Details Column */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Recommendations Highlight if Low Score */}
            {result.score < 60 && (
                <div className="bg-amber-50 dark:bg-amber-500/10 p-6 rounded-3xl border border-amber-100 dark:border-amber-500/20">
                    <h3 className="text-lg font-bold text-amber-800 dark:text-amber-400 mb-3 flex items-center gap-2">
                        <AlertTriangle size={20} /> Atenção: Compatibilidade Baixa
                    </h3>
                    <p className="text-sm text-amber-700 dark:text-amber-500/80 mb-4 leading-relaxed">
                        Seu currículo não parece alinhado com esta vaga. Veja abaixo sugestões de como adaptar suas experiências:
                    </p>
                    <ul className="space-y-3">
                        {result.recommendations.slice(0, 3).map((rec, i) => (
                            <li key={i} className="flex gap-3 text-amber-900 dark:text-amber-300 text-sm font-medium">
                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0"></span> {rec}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Strengths */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-emerald-600 dark:text-emerald-400 mb-4 flex items-center gap-2">
                <CheckCircle size={20} /> Pontos Fortes
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.strengths.map((item, idx) => (
                  <span key={idx} className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-4 py-1.5 rounded-full text-sm font-medium border border-emerald-100 dark:border-emerald-500/20">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Missing */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-red-600 dark:text-red-400 mb-4 flex items-center gap-2">
                <AlertTriangle size={20} /> Faltante / Não Aplicável
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.missingSkills.map((item, idx) => (
                  <span key={idx} className="bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 px-4 py-1.5 rounded-full text-sm font-medium border border-red-100 dark:border-red-500/20">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* General Recommendations */}
            {result.score >= 60 && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-indigo-600 dark:text-indigo-400 mb-4 flex items-center gap-2">
                    <BrainCircuit size={20} /> Sugestões de Melhoria
                </h3>
                <ul className="space-y-4">
                    {result.recommendations.map((item, idx) => (
                    <li key={idx} className="flex gap-4 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                        <span className="flex-shrink-0 w-6 h-6 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center text-xs font-bold">
                        {idx + 1}
                        </span>
                        {item}
                    </li>
                    ))}
                </ul>
                </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
};