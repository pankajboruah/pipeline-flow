import { FlaskConical, GitBranch, Hammer, Rocket, Split, UserCheck, Zap } from 'lucide-react';
import type { ComponentType } from 'react';
import type { StageConfig, StageStatus, StageType } from './PipelineBuilder.types';

export const NODE_WIDTH = 220;

export const NODE_HEIGHT = 72;

export const PALETTE_STAGE_TYPES: StageType[] = [
  'trigger',
  'build',
  'test',
  'approval',
  'deploy',
  'parallel',
  'conditional',
];

export const STAGE_LABELS: Record<StageType, string> = {
  trigger: 'Trigger',
  build: 'Build',
  test: 'Test',
  approval: 'Approval',
  deploy: 'Deploy',
  parallel: 'Parallel',
  conditional: 'Conditional',
};

export const STAGE_DESCRIPTIONS: Record<StageType, string> = {
  trigger: 'Starts the pipeline',
  build: 'Compiles and packages the app',
  test: 'Runs the test suite',
  approval: 'Waits for manual approval',
  deploy: 'Ships to an environment',
  parallel: 'Fans out into concurrent branches',
  conditional: 'Branches on a condition',
};

export const STAGE_ICONS: Record<StageType, ComponentType<{ className?: string }>> = {
  trigger: Zap,
  build: Hammer,
  test: FlaskConical,
  approval: UserCheck,
  deploy: Rocket,
  parallel: Split,
  conditional: GitBranch,
};

export const STATUS_LABELS: Record<StageStatus, string> = {
  idle: 'Idle',
  running: 'Running',
  success: 'Success',
  failed: 'Failed',
  skipped: 'Skipped',
};

export function defaultConfigForType(type: StageType): StageConfig {
  switch (type) {
    case 'trigger':
      return { kind: 'trigger' };
    case 'parallel':
      return { kind: 'parallel' };
    case 'conditional':
      return { kind: 'conditional', condition: 'branch == main', branch: 'true' };
    case 'approval':
      return { kind: 'approval', approver: 'you' };
    case 'build':
    case 'test':
    case 'deploy':
      return { kind: 'runnable', outcome: 'success' };
    default:
      return { kind: 'trigger' };
  }
}
