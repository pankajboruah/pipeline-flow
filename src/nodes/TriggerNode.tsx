import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STATUS_BORDER_CLASS } from '@/theme/colors';
import type { PipelineNode } from '@/PipelineBuilder/PipelineBuilder.types';
import { NodeStatusBadge } from './NodeStatusBadge';

export function TriggerNode({ data, selected }: NodeProps<PipelineNode>) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 shadow-sm',
        'border-l-4',
        STATUS_BORDER_CLASS[data.status],
        selected && 'ring-2 ring-ring'
      )}
    >
      <Zap className='size-4 text-muted-foreground' />
      <div className='flex flex-col'>
        <span className='text-sm font-medium leading-tight'>{data.label}</span>
        <NodeStatusBadge status={data.status} />
      </div>
      <Handle type='source' position={Position.Right} className='!bg-primary' />
    </div>
  );
}
