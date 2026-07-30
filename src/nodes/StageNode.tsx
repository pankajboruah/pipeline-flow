import { Handle, Position, type NodeProps } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { STATUS_BORDER_CLASS } from '@/theme/colors';
import { STAGE_ICONS } from '@/PipelineBuilder/PipelineBuilder.constants';
import type { PipelineNode } from '@/PipelineBuilder/PipelineBuilder.types';
import { NodeStatusBadge } from './NodeStatusBadge';

export function StageNode({ data, type, selected }: NodeProps<PipelineNode>) {
  const Icon = STAGE_ICONS[type ?? 'build'];
  const isParallel = data.config.kind === 'parallel';

  return (
    <div
      className={cn(
        'flex min-w-[200px] items-center gap-3 rounded-lg border border-border bg-card px-3.5 py-3 shadow-sm',
        'border-l-4',
        STATUS_BORDER_CLASS[data.status],
        selected && 'ring-2 ring-ring'
      )}
    >
      <Handle type='target' position={Position.Left} className='!bg-muted-foreground' />
      <Icon className='size-4 shrink-0 text-muted-foreground' />
      <div className='flex min-w-0 flex-col'>
        <span className='truncate text-sm font-medium leading-tight'>{data.label}</span>
        {!isParallel && <NodeStatusBadge status={data.status} />}
      </div>
      <Handle type='source' position={Position.Right} className='!bg-primary' />
    </div>
  );
}
