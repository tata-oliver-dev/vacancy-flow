export enum ApplicationStatus {
  SAVED = 'SAVED',
  APPLIED = 'APPLIED',
  INTERVIEW = 'INTERVIEW',
  OFFER = 'OFFER',
  REJECTED = 'REJECTED',
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  timestamp: number;
}

export interface ScoreHistoryEntry {
  score: number;
  timestamp: number;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  jobDescription: string;
  resumeText?: string;
  resumeFileName?: string;
  jobUrl?: string;
  status: ApplicationStatus;
  statusHistory: StatusHistoryEntry[];
  matchScore: number;
  scoreHistory?: ScoreHistoryEntry[];
  createdAt: number;
  notes?: string;
  aiAnalysis?: AiAnalysisResult;
}

export interface AiAnalysisResult {
  score: number;
  strengths: string[];
  missingSkills: string[];
  recommendations: string[];
  summary: string;
}

export interface ColumnType {
  id: ApplicationStatus;
  title: string;
  color: string;
}