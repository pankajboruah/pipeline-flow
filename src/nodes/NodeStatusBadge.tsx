import { STATUS_DOT_CLASS, STATUS_TEXT_CLASS } from '@/theme/colors';
import { STATUS_LABELS } from '@/PipelineBuilder/PipelineBuilder.constants';
import type { StageStatus } from '@/PipelineBuilder/PipelineBuilder.types';
import { cn } from '@/lib/utils';

interface NodeStatusBadgeProps {
  status: StageStatus;
}

export function NodeStatusBadge({ status }: NodeStatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium',
        STATUS_TEXT_CLASS[status]
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full',
          STATUS_DOT_CLASS[status],
          status === 'running' && 'animate-pulse'
        )}
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
