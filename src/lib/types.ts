export type RiskSeverity = 'HIGH' | 'MEDIUM' | 'LOW';
export type ClauseType =
  | 'liability'
  | 'ip'
  | 'termination'
  | 'payment'
  | 'change-control'
  | 'confidentiality'
  | 'indemnification'
  | 'warranty'
  | 'dispute-resolution'
  | 'governing-law'
  | 'force-majeure'
  | 'other';

export type SignalRecommendation = 'SIGN' | 'NEGOTIATE' | 'REJECT' | 'REVIEW';
export type AnalysisStatus = 'pending' | 'running' | 'complete' | 'failed';
export type PipelineStage =
  | 'parsing'
  | 'chunking'
  | 'identifying'
  | 'scoring'
  | 'recommending'
  | 'summarising'
  | 'complete'
  | 'error';

export interface RiskClause {
  id: string;
  title: string;
  type: ClauseType;
  text: string;
  location: string;
  severity: RiskSeverity;
  riskFactors: string[];
  explanation: string;
  recommendation: string;
}

export interface ContractSummary {
  overallRisk: RiskSeverity;
  executiveSummary: string;
  keyThemes: string[];
  criticalItems: Array<{ item: string; action: string }>;
  signalRecommendation: SignalRecommendation;
}

export interface ContractAnalysis {
  id: string;
  status: AnalysisStatus;
  fileName: string;
  createdAt: string;
  completedAt?: string;
  clauses: RiskClause[];
  summary?: ContractSummary;
  error?: string;
}

export interface ProgressEvent {
  event: 'progress' | 'clause' | 'complete' | 'error';
  stage: PipelineStage;
  progress: number;
  message: string;
  clause?: RiskClause;
  data?: ContractAnalysis;
  error?: string;
}

export const CLAUSE_TYPE_LABELS: Record<ClauseType, string> = {
  liability: 'Liability',
  ip: 'Intellectual Property',
  termination: 'Termination',
  payment: 'Payment',
  'change-control': 'Change Control',
  confidentiality: 'Confidentiality',
  indemnification: 'Indemnification',
  warranty: 'Warranty',
  'dispute-resolution': 'Dispute Resolution',
  'governing-law': 'Governing Law',
  'force-majeure': 'Force Majeure',
  other: 'Other',
};

export const PIPELINE_STAGES: Record<PipelineStage, { label: string; icon: string }> = {
  parsing: { label: 'Parsing Document', icon: '📄' },
  chunking: { label: 'Identifying Clauses', icon: '✂️' },
  identifying: { label: 'Classifying Content', icon: '🔍' },
  scoring: { label: 'Assessing Risk', icon: '⚖️' },
  recommending: { label: 'Generating Recommendations', icon: '💡' },
  summarising: { label: 'Creating Summary', icon: '📊' },
  complete: { label: 'Analysis Complete', icon: '✅' },
  error: { label: 'Analysis Failed', icon: '❌' },
};
