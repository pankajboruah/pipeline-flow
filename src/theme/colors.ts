import type { StageStatus } from '@/PipelineBuilder/PipelineBuilder.types';

export const STATUS_BORDER_CLASS: Record<StageStatus, string> = {
  idle: 'border-l-status-idle',
  running: 'border-l-status-running',
  success: 'border-l-status-success',
  failed: 'border-l-status-failed',
  skipped: 'border-l-status-idle',
};

export const STATUS_TEXT_CLASS: Record<StageStatus, string> = {
  idle: 'text-status-idle',
  running: 'text-status-running',
  success: 'text-status-success',
  failed: 'text-status-failed',
  skipped: 'text-muted-foreground',
};

export const STATUS_DOT_CLASS: Record<StageStatus, string> = {
  idle: 'bg-status-idle',
  running: 'bg-status-running',
  success: 'bg-status-success',
  failed: 'bg-status-failed',
  skipped: 'bg-muted-foreground',
};

export const STATUS_STROKE: Record<StageStatus, string> = {
  idle: 'var(--status-idle)',
  running: 'var(--status-running)',
  success: 'var(--status-success)',
  failed: 'var(--status-failed)',
  skipped: 'var(--status-idle)',
};
