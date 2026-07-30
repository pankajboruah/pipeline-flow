import { defaultConfigForType, STAGE_LABELS } from '@/PipelineBuilder/PipelineBuilder.constants';
import type {
  ConditionalBranch,
  Pipeline,
  PipelineEdge,
  PipelineNode,
  StageType,
} from '@/PipelineBuilder/PipelineBuilder.types';

export function makeNode(
  id: string,
  type: StageType,
  position: { x: number; y: number },
  label?: string
): PipelineNode {
  return {
    id,
    type,
    position,
    data: {
      label: label ?? STAGE_LABELS[type],
      status: 'idle',
      config: defaultConfigForType(type),
    },
  };
}

export function makeEdge(
  source: string,
  target: string,
  sourceHandle?: ConditionalBranch
): PipelineEdge {
  return {
    id: `${source}->${target}${sourceHandle ? `-${sourceHandle}` : ''}`,
    source,
    target,
    sourceHandle,
    type: 'pipeline',
    data: { state: 'idle', branch: sourceHandle },
  };
}

export function definePreset(nodes: PipelineNode[], edges: PipelineEdge[]): Pipeline {
  return { nodes, edges };
}
