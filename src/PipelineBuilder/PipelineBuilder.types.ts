import type { Edge, Node } from '@xyflow/react';

export type StageType =
  'trigger' | 'build' | 'test' | 'approval' | 'deploy' | 'parallel' | 'conditional';

export type StageStatus = 'idle' | 'running' | 'success' | 'failed' | 'skipped';

export type StageOutcome = 'success' | 'failed';

export type ConditionalBranch = 'true' | 'false';

export type StageConfig =
  | { kind: 'trigger' }
  | { kind: 'runnable'; outcome: StageOutcome }
  | { kind: 'approval'; approver: string }
  | { kind: 'parallel' }
  | { kind: 'conditional'; condition: string; branch: ConditionalBranch };

export interface PipelineNodeData extends Record<string, unknown> {
  label: string;
  status: StageStatus;
  config: StageConfig;
}

export type PipelineNode = Node<PipelineNodeData, StageType>;

export interface PipelineEdgeData extends Record<string, unknown> {
  state: StageStatus;
  branch?: ConditionalBranch;
}

export type PipelineEdge = Edge<PipelineEdgeData>;

export interface Pipeline {
  nodes: PipelineNode[];
  edges: PipelineEdge[];
}
