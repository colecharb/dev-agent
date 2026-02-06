export interface ClientRequest {
  id: string;
  fromEmail: string;
  fromName: string;
  subject: string;
  body: string;
  timestamp: Date;
  repositoryUrl: string;
  status: 'received' | 'analyzing' | 'processing' | 'completed' | 'failed';
}

export interface AgentDecision {
  canHandle: boolean;
  confidence: number;
  reasoning: string;
  estimatedComplexity: 'simple' | 'moderate' | 'complex';
  requiresHumanReview: boolean;
}

export interface PullRequestDetails {
  id: string;
  requestId: string;
  title: string;
  description: string;
  branch: string;
  url: string;
  status: 'draft' | 'ready' | 'merged' | 'closed';
}

export interface GitRepository {
  owner: string;
  name: string;
  url: string;
  branch: string;
}

export interface CodeChangeResult {
  files: Array<{
    path: string;
    content: string;
    operation: 'create' | 'modify' | 'delete';
  }>;
  commitMessage: string;
  summary: string;
}
