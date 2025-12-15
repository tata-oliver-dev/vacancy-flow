import React, { useState, useEffect, useRef } from 'react';
import { JobApplication, ApplicationStatus, User } from './types';
import { getApplications, saveApplication } from './services/storage';
import { getCurrentUser, logout } from './services/auth';
import { Analyzer } from './components/Analyzer';
import { Kanban } from './components/Kanban';
import { AuthPage } from './components/AuthPage';
import { LayoutDashboard, PlusCircle, Briefcase, X, ExternalLink, FileText, StickyNote, History, Sun, Moon, TrendingUp, LogOut, Check, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

enum View {
  DASHBOARD = 'dashboard',
  NEW_ANALYSIS = 'new_analysis'
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  
  // Auto-save states
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') || 'light';
    }
    return 'light';
  });

  useEffect(() => {
    // Check for logged in user
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  const refreshData = () => {
    setApplications(getApplications());
  };

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  const getStatusLabel = (status: ApplicationStatus) => {
    switch(status) {
        case ApplicationStatus.SAVED: return "Salvo";
        case ApplicationStatus.APPLIED: return "Aplicado";
        case ApplicationStatus.INTERVIEW: return "Entrevista";
        case ApplicationStatus.OFFER: return "Proposta";
        case ApplicationStatus.REJECTED: return "Encerrado";
        default: return status;
    }
  };

  // If not logged in, show Auth Page
  if (!user) {
    return <AuthPage onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] flex flex-col md:flex-row font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-72 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-r border-slate-100 dark:border-slate-800/50 flex-shrink-0 flex flex-col transition-colors duration-300 z-20">
        <div className="p-8 pb-4">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                <Briefcase size={16} strokeWidth={3} />
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Vacancy Flow
            </h1>
          </div>
          <p className="text-xs font-medium text-slate-400 pl-11">Analise de recrutamento com Ia</p>
        </div>
        
        <div className="px-8 py-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{user.name}</span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider">Free Plan</span>
                </div>
            </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 mt-2">
          <button
            onClick={() => setCurrentView(View.DASHBOARD)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
              currentView === View.DASHBOARD 
                ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400' 
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <LayoutDashboard size={18} strokeWidth={2} /> Dashboard
          </button>
          <button
            onClick={() => setCurrentView(View.NEW_ANALYSIS)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
              currentView === View.NEW_ANALYSIS
                ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400' 
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <PlusCircle size={18} strokeWidth={2} /> Nova Análise
          </button>
        </nav>

        <div className="p-4 space-y-2 mb-2">
           <div className="bg-slate-900 dark:bg-slate-800 rounded-2xl p-5 text-white relative overflow-hidden mb-4 shadow-xl shadow-slate-900/10">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-10 -mt-10 blur-xl"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-indigo-500/20 rounded-full -ml-8 -mb-8 blur-xl"></div>
            <p className="text-xs font-medium text-slate-300 mb-1 relative z-10">Total de Vagas</p>
            <p className="text-3xl font-bold relative z-10">{applications.length}</p>
          </div>

          <button 
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-slate-500 dark:text-slate-400 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <span className="flex items-center gap-3">
              {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
              {theme === 'light' ? 'Modo Claro' : 'Modo Escuro'}
            </span>
          </button>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-500 dark:text-red-400 text-sm hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
          >
             <LogOut size={18} /> Sair
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden h-screen flex flex-col relative z-10">
        <header className="h-20 flex items-center px-8 justify-between flex-shrink-0">
           <div>
             <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
                {currentView === View.DASHBOARD ? 'Visão Geral' : 'Análise de Compatibilidade'}
             </h2>
             <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {currentView === View.DASHBOARD ? 'Gerencie suas candidaturas em um só lugar' : 'Utilize IA para otimizar suas chances'}
             </p>
           </div>
           
           <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-medium border border-emerald-100 dark:border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Sistema Operacional
              </div>
           </div>
        </header>

        <div className="flex-1 overflow-auto px-6 pb-6 md:px-8 md:pb-8">
          {currentView === View.DASHBOARD ? (
            <Kanban 
              applications={applications} 
              onUpdate={refreshData} 
              onViewDetails={setSelectedApp}
            />
          ) : (
            <Analyzer onSaved={() => {
              refreshData();
              setCurrentView(View.DASHBOARD);
            }} />
          )}
        </div>
      </main>

      {/* Application Details Modal */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-900/20 dark:bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-100 dark:border-slate-800 transition-colors duration-300">
            <div className="p-6 border-b border-slate-50 dark:border-slate-800/50 flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                    {selectedApp.role}
                    {selectedApp.jobUrl && (
                        <a 
                            href={selectedApp.jobUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 transition-colors"
                            title="Ir para a vaga"
                        >
                            <ExternalLink size={18} />
                        </a>
                    )}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-2 mt-1">
                  <Building2Icon /> {selectedApp.company}
                </p>
              </div>
              <button 
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 p-2 rounded-full"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                   <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Status Atual</span>
                   <p className="font-semibold text-slate-900 dark:text-white mt-1 text-lg">{getStatusLabel(selectedApp.status)}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                   <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Score IA</span>
                   <div className="flex items-center gap-2 mt-1">
                       <p className={`font-bold text-lg ${
                         selectedApp.matchScore >= 80 ? 'text-emerald-500' : 
                         selectedApp.matchScore >= 50 ? 'text-amber-500' : 'text-red-500'
                       }`}>{selectedApp.matchScore}%</p>
                   </div>
                </div>
              </div>
              
              {/* Score Evolution Chart */}
              {selectedApp.matchScore > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm">
                    <h4 className="font-semibold text-slate-900 dark:text-white mb-6 flex items-center gap-2 text-sm">
                        <TrendingUp size={16} className="text-indigo-500" /> Evolução do Score
                    </h4>
                    <div className="h-40 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={selectedApp.scoreHistory || [{ score: selectedApp.matchScore, timestamp: selectedApp.createdAt }]}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#334155' : '#f1f5f9'} />
                                <XAxis 
                                    dataKey="timestamp" 
                                    tickFormatter={(timestamp) => new Date(timestamp).toLocaleDateString()}
                                    stroke={theme === 'dark' ? '#64748b' : '#94a3b8'}
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis 
                                    domain={[0, 100]} 
                                    stroke={theme === 'dark' ? '#64748b' : '#94a3b8'}
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip 
                                    labelFormatter={(t) => new Date(t).toLocaleString()}
                                    contentStyle={{ 
                                        backgroundColor: theme === 'dark' ? '#1e293b' : '#fff', 
                                        borderColor: theme === 'dark' ? '#334155' : '#f1f5f9',
                                        borderRadius: '12px',
                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                        fontSize: '12px'
                                    }}
                                    itemStyle={{ color: theme === 'dark' ? '#e2e8f0' : '#1e293b' }}
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="score" 
                                    stroke="#6366f1" 
                                    strokeWidth={3}
                                    dot={{ fill: '#6366f1', strokeWidth: 0, r: 4 }}
                                    activeDot={{ r: 6, strokeWidth: 0 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
              )}

              {/* Resume Info */}
              {selectedApp.resumeFileName && (
                  <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-sm text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800">
                      <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
                        <FileText size={20} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mb-0.5">Currículo Anexado</p>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedApp.resumeFileName}</p>
                      </div>
                  </div>
              )}

              {/* History Section */}
              <div className="space-y-4">
                <h4 className="font-semibold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                  <History size={16} className="text-slate-400" /> Linha do Tempo
                </h4>
                <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-3 space-y-6 pl-6 py-2">
                  {[...(selectedApp.statusHistory || [])].reverse().map((entry, idx) => (
                    <div key={idx} className="relative">
                      <span className="absolute -left-[31px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-4 border-indigo-100 dark:border-indigo-900 ring-2 ring-indigo-500"></span>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-200">{getStatusLabel(entry.status)}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{new Date(entry.timestamp).toLocaleString('pt-BR')}</p>
                    </div>
                  ))}
                  {(!selectedApp.statusHistory || selectedApp.statusHistory.length === 0) && (
                      <p className="text-sm text-slate-400 italic">Sem histórico disponível.</p>
                  )}
                </div>
              </div>

              {/* Notes Section with Auto-Save */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                      <StickyNote size={16} className="text-slate-400" /> Notas & Observações
                    </h4>
                    
                    {/* Status Indicators */}
                    {saveStatus === 'saving' && (
                        <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
                            <Loader2 size={10} className="animate-spin" /> Salvando...
                        </span>
                    )}
                    {saveStatus === 'saved' && (
                        <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-full">
                            <Check size={10} /> Salvo
                        </span>
                    )}
                </div>
                <textarea
                  className="w-full h-32 p-4 bg-yellow-50/50 dark:bg-yellow-900/10 border-none rounded-xl focus:ring-2 focus:ring-yellow-400/50 focus:outline-none resize-none text-sm transition-all text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 shadow-sm shadow-yellow-100/50 dark:shadow-none"
                  placeholder="Escreva suas anotações sobre entrevistas, tarefas ou contatos aqui..."
                  value={selectedApp.notes || ''}
                  spellCheck={false}
                  onChange={(e) => {
                    const newNotes = e.target.value;
                    const updatedApp = { ...selectedApp, notes: newNotes };
                    
                    // 1. Update UI Immediately
                    setSelectedApp(updatedApp);
                    setSaveStatus('saving');

                    // 2. Debounce Saving (wait 800ms after last keystroke)
                    if (debounceRef.current) {
                        clearTimeout(debounceRef.current);
                    }

                    debounceRef.current = setTimeout(() => {
                        saveApplication(updatedApp);
                        setApplications(prev => prev.map(app => app.id === updatedApp.id ? updatedApp : app));
                        setSaveStatus('saved');
                        
                        // Hide "Saved" after 1.5 seconds
                        setTimeout(() => {
                            setSaveStatus(prev => prev === 'saved' ? 'idle' : prev);
                        }, 1500);
                    }, 800);
                  }}
                />
              </div>

              {selectedApp.aiAnalysis && (
                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="font-semibold text-slate-900 dark:text-white text-sm">Feedback da IA</h4>
                  <div className="bg-indigo-50 dark:bg-indigo-500/10 p-5 rounded-2xl text-sm text-indigo-900 dark:text-indigo-200 leading-relaxed">
                    {selectedApp.aiAnalysis.summary}
                  </div>
                  
                  <div className="bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl">
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Recomendações</p>
                    <ul className="space-y-2">
                      {selectedApp.aiAnalysis.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0"></span>
                            {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <h4 className="font-semibold text-slate-900 dark:text-white text-sm">Descrição da Vaga</h4>
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                    <p className="text-sm text-slate-500 dark:text-slate-400 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                    {selectedApp.jobDescription}
                    </p>
                </div>
              </div>

            </div>
            
            <div className="p-4 border-t border-slate-50 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-end">
                <button 
                    onClick={() => setSelectedApp(null)}
                    className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                    Fechar
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Building2Icon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <path d="M10 6h4" />
    <path d="M10 10h4" />
    <path d="M10 14h4" />
    <path d="M10 18h4" />
  </svg>
);

export default App;