import { Handle, Position, type NodeProps } from '@xyflow/react';
import { GitBranch } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STATUS_BORDER_CLASS } from '@/theme/colors';
import type { PipelineNode } from '@/PipelineBuilder/PipelineBuilder.types';
import { NodeStatusBadge } from './NodeStatusBadge';

export function ConditionalNode({ data, selected }: NodeProps<PipelineNode>) {
  const condition = data.config.kind === 'conditional' ? data.config.condition : '';

  return (
    <div
      className={cn(
        'relative flex min-w-[220px] flex-col gap-1.5 rounded-lg border border-border bg-card px-3.5 py-3 shadow-sm',
        'border-l-4',
        STATUS_BORDER_CLASS[data.status],
        selected && 'ring-2 ring-ring'
      )}
    >
      <Handle type='target' position={Position.Left} className='!bg-muted-foreground' />
      <div className='flex items-center gap-2'>
        <GitBranch className='size-4 shrink-0 text-muted-foreground' />
        <span className='truncate text-sm font-medium leading-tight'>{data.label}</span>
      </div>
      <code className='truncate rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground'>
        {condition}
      </code>
      <NodeStatusBadge status={data.status} />

      <Handle
        type='source'
        id='true'
        position={Position.Right}
        style={{ top: '35%' }}
        className='!bg-status-success'
      />
      <span className='pointer-events-none absolute right-1.5 top-[27%] text-[10px] text-status-success'>
        true
      </span>
      <Handle
        type='source'
        id='false'
        position={Position.Right}
        style={{ top: '75%' }}
        className='!bg-status-failed'
      />
      <span className='pointer-events-none absolute right-1.5 top-[67%] text-[10px] text-status-failed'>
        false
      </span>
    </div>
  );
}
