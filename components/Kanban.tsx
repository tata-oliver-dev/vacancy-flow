import React, { useState, useMemo } from 'react';
import { JobApplication, ApplicationStatus, ColumnType } from '../types';
import { updateApplicationStatus, deleteApplication } from '../services/storage';
import { Trash2, Calendar, Building2, Search, Filter, SlidersHorizontal, XCircle, MoreHorizontal, ArrowUpRight } from 'lucide-react';

interface KanbanProps {
  applications: JobApplication[];
  onUpdate: () => void;
  onViewDetails: (app: JobApplication) => void;
}

const COLUMNS: ColumnType[] = [
  { id: ApplicationStatus.SAVED, title: 'Salvo', color: 'text-slate-500' },
  { id: ApplicationStatus.APPLIED, title: 'Aplicado', color: 'text-blue-500' },
  { id: ApplicationStatus.INTERVIEW, title: 'Entrevista', color: 'text-purple-500' },
  { id: ApplicationStatus.OFFER, title: 'Proposta', color: 'text-emerald-500' },
  { id: ApplicationStatus.REJECTED, title: 'Encerrado', color: 'text-red-500' },
];

export const Kanban: React.FC<KanbanProps> = ({ applications, onUpdate, onViewDetails }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [minScore, setMinScore] = useState(0);
  
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('appId', id);
    // Add a visual drag effect class to body or dragged element if needed
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, status: ApplicationStatus) => {
    const id = e.dataTransfer.getData('appId');
    updateApplicationStatus(id, status);
    onUpdate();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm('Tem certeza que deseja remover esta candidatura?')) {
        deleteApplication(id);
        onUpdate();
    }
  };

  // Extract unique companies for filter dropdown
  const companies = useMemo(() => {
    const unique = new Set(applications.map(app => app.company));
    return Array.from(unique).sort();
  }, [applications]);

  // Filter Logic
  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.role.toLowerCase().includes(searchTerm.toLowerCase()) || 
      app.company.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCompany = selectedCompany ? app.company === selectedCompany : true;
    
    const matchesScore = app.matchScore >= minScore;

    return matchesSearch && matchesCompany && matchesScore;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCompany('');
    setMinScore(0);
  };

  const getScoreStyles = (score: number) => {
    if (score >= 80) return {
        bg: 'bg-emerald-50 dark:bg-emerald-500/10',
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-100 dark:border-emerald-500/20',
        dot: 'bg-emerald-500'
    };
    if (score >= 50) return {
        bg: 'bg-amber-50 dark:bg-amber-500/10',
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-100 dark:border-amber-500/20',
        dot: 'bg-amber-500'
    };
    return {
        bg: 'bg-red-50 dark:bg-red-500/10',
        text: 'text-red-600 dark:text-red-400',
        border: 'border-red-100 dark:border-red-500/20',
        dot: 'bg-red-500'
    };
  };

  const hasActiveFilters = searchTerm || selectedCompany || minScore > 0;

  return (
    <div className="flex flex-col h-full">
      {/* Filters Toolbar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-2 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between flex-shrink-0 transition-colors duration-200 z-10">
        
        {/* Search Bar */}
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar..." 
            className="w-full pl-11 pr-4 py-2.5 bg-transparent border-none focus:ring-0 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Filters Group */}
        <div className="flex items-center gap-4 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 px-2">
            
            {/* Company Select */}
            <div className="flex items-center gap-2 min-w-[150px] bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-1.5">
                <Filter size={14} className="text-slate-400" />
                <select 
                    className="w-full bg-transparent border-none text-xs font-medium text-slate-700 dark:text-slate-200 focus:ring-0 outline-none cursor-pointer"
                    value={selectedCompany}
                    onChange={(e) => setSelectedCompany(e.target.value)}
                >
                    <option value="">Todas as Empresas</option>
                    {companies.map(company => (
                        <option key={company} value={company}>{company}</option>
                    ))}
                </select>
            </div>

            {/* Score Slider */}
            <div className="flex items-center gap-3 min-w-[180px] bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-1.5">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal size={14} className="text-slate-400" />
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Min Score: {minScore}%</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    step="5"
                    value={minScore}
                    onChange={(e) => setMinScore(Number(e.target.value))}
                    className="w-16 h-1 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
            </div>

            {/* Clear Filters Button */}
            {hasActiveFilters && (
                <button 
                    onClick={clearFilters}
                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium whitespace-nowrap px-2 transition-colors"
                >
                    <XCircle size={14} /> Limpar
                </button>
            )}
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 flex overflow-x-auto gap-8 pb-4">
        {COLUMNS.map((col) => {
          const appsInCol = filteredApplications.filter((app) => app.status === col.id);
          
          return (
            <div
              key={col.id}
              className="flex-shrink-0 w-[300px] flex flex-col h-full"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
            >
              {/* Header */}
              <div className="pb-4 flex justify-between items-center px-1">
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${col.color.replace('text-', 'bg-')}`}></span>
                    <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm tracking-wide">{col.title}</h3>
                </div>
                <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {appsInCol.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar pb-10">
                {appsInCol.length === 0 && (
                  <div className="h-24 flex items-center justify-center rounded-2xl border-2 border-dashed border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                     <p className="text-xs text-slate-400 font-medium">Vazio</p>
                  </div>
                )}
                {appsInCol.map((app) => {
                  const scoreStyle = getScoreStyles(app.matchScore);
                  
                  return (
                    <div
                      key={app.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, app.id)}
                      onClick={() => onViewDetails(app)}
                      className="group relative bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-lg hover:-translate-y-1 hover:border-indigo-200 dark:hover:border-indigo-800/50 transition-all duration-300 ease-in-out cursor-pointer"
                    >
                      {/* Top Row: Score Badge & Actions */}
                      <div className="flex justify-between items-start mb-3">
                         <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${scoreStyle.bg} ${scoreStyle.border} ${scoreStyle.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${scoreStyle.dot}`}></span>
                            <span className="text-[10px] font-bold tracking-wide">{app.matchScore}% Match</span>
                         </div>
                         
                         <button 
                             onClick={(e) => handleDelete(app.id, e)}
                             className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-300 hover:text-red-500 rounded-lg"
                             title="Remover"
                         >
                             <Trash2 size={14} />
                         </button>
                      </div>

                      {/* Main Info */}
                      <div className="mb-4">
                           <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mb-1 leading-snug line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                               {app.role}
                           </h4>
                           <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                              <Building2 size={12} strokeWidth={2.5} />
                              <span className="truncate max-w-[180px]">{app.company}</span>
                          </div>
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-slate-50 dark:border-slate-800 mt-2">
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                          <Calendar size={12} />
                          {new Date(app.createdAt).toLocaleDateString('pt-BR')}
                        </div>
                        
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity -mr-1">
                             <span className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg text-slate-400 dark:text-slate-500 flex items-center justify-center">
                                 <ArrowUpRight size={14} />
                             </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};