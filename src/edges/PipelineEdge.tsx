import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps } from '@xyflow/react';
import { STATUS_STROKE } from '@/theme/colors';
import type { PipelineEdge as PipelineEdgeModel } from '@/PipelineBuilder/PipelineBuilder.types';

export function PipelineEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerEnd,
}: EdgeProps<PipelineEdgeModel>) {
  const state = data?.state ?? 'idle';
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 8,
  });
  const isRunning = state === 'running';

  return (
    <>
      <BaseEdge
        path={path}
        markerEnd={markerEnd}
        style={{
          stroke: STATUS_STROKE[state],
          strokeWidth: 2,
          strokeDasharray: isRunning ? 6 : undefined,
          animation: isRunning ? 'pipeline-dash 0.6s linear infinite' : undefined,
        }}
      />
      {data?.branch && (
        <EdgeLabelRenderer>
          <div
            className='pointer-events-none absolute rounded bg-card px-1 text-[10px] text-muted-foreground'
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          >
            {data.branch}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
