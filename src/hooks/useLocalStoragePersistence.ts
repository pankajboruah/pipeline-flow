import { useEffect, useRef } from 'react';
import type { Pipeline, PipelineEdge, PipelineNode } from '@/PipelineBuilder/PipelineBuilder.types';

const STORAGE_KEY = 'pipeline-flow:pipeline-v1';
const SAVE_DEBOUNCE_MS = 400;

function toIdle(pipeline: Pipeline): Pipeline {
  return {
    nodes: pipeline.nodes.map((node) => ({ ...node, data: { ...node.data, status: 'idle' } })),
    edges: pipeline.edges.map((edge) => ({ ...edge, data: { ...edge.data, state: 'idle' } })),
  };
}

export function loadPersistedPipeline(): Pipeline | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    return toIdle(JSON.parse(raw) as Pipeline);
  } catch {
    return null;
  }
}

export function usePersistPipeline(nodes: PipelineNode[], edges: PipelineEdge[]) {
  const timeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      const pipeline = toIdle({ nodes, edges });
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pipeline));
    }, SAVE_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutRef.current);
  }, [nodes, edges]);
}
