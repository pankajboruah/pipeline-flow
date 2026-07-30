import { useCallback, useRef, useState } from 'react';
import type {
  PipelineEdge,
  PipelineNode,
  StageOutcome,
  StageStatus,
} from '@/PipelineBuilder/PipelineBuilder.types';

const RUN_DELAY_MS = 700;

type SetNodes = (updater: (nodes: PipelineNode[]) => PipelineNode[]) => void;
type SetEdges = (updater: (edges: PipelineEdge[]) => PipelineEdge[]) => void;

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

interface ActiveGraph {
  childEdges: Map<string, PipelineEdge[]>;
  parentEdges: Map<string, PipelineEdge[]>;
  expectedParents: Map<string, number>;
}

function buildActiveGraph(nodes: PipelineNode[], edges: PipelineEdge[]): ActiveGraph {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const outgoingByNode = new Map<string, PipelineEdge[]>();
  for (const edge of edges) {
    outgoingByNode.set(edge.source, [...(outgoingByNode.get(edge.source) ?? []), edge]);
  }

  const childEdges = new Map<string, PipelineEdge[]>();
  const parentEdges = new Map<string, PipelineEdge[]>();
  const expectedParents = new Map<string, number>();
  const visited = new Set<string>();
  const queue = nodes.filter((node) => node.type === 'trigger').map((node) => node.id);

  while (queue.length > 0) {
    const nodeId = queue.shift();
    if (!nodeId || visited.has(nodeId)) continue;
    visited.add(nodeId);

    const node = nodeById.get(nodeId);
    let outgoing = outgoingByNode.get(nodeId) ?? [];
    if (node?.type === 'conditional' && node.data.config.kind === 'conditional') {
      const activeBranch = node.data.config.branch;
      outgoing = outgoing.filter((edge) => edge.sourceHandle === activeBranch);
    }

    childEdges.set(nodeId, outgoing);
    for (const edge of outgoing) {
      expectedParents.set(edge.target, (expectedParents.get(edge.target) ?? 0) + 1);
      parentEdges.set(edge.target, [...(parentEdges.get(edge.target) ?? []), edge]);
      queue.push(edge.target);
    }
  }

  return { childEdges, parentEdges, expectedParents };
}

export function usePipelineSimulation(
  nodes: PipelineNode[],
  edges: PipelineEdge[],
  setNodes: SetNodes,
  setEdges: SetEdges
) {
  const [isRunning, setIsRunning] = useState(false);
  const runTokenRef = useRef(0);
  const approvalResolversRef = useRef(new Map<string, (outcome: StageOutcome) => void>());

  const setNodeStatus = useCallback(
    (nodeId: string, status: StageStatus) => {
      setNodes((current) =>
        current.map((node) =>
          node.id === nodeId ? { ...node, data: { ...node.data, status } } : node
        )
      );
    },
    [setNodes]
  );

  const setEdgeState = useCallback(
    (edgeId: string, state: StageStatus) => {
      setEdges((current) =>
        current.map((edge) =>
          edge.id === edgeId ? { ...edge, data: { ...edge.data, state } } : edge
        )
      );
    },
    [setEdges]
  );

  const resetStatuses = useCallback(() => {
    runTokenRef.current += 1;
    approvalResolversRef.current.clear();
    setIsRunning(false);
    setNodes((current) =>
      current.map((node) => ({ ...node, data: { ...node.data, status: 'idle' } }))
    );
    setEdges((current) =>
      current.map((edge) => ({ ...edge, data: { ...edge.data, state: 'idle' } }))
    );
  }, [setNodes, setEdges]);

  const approve = useCallback((nodeId: string) => {
    approvalResolversRef.current.get(nodeId)?.('success');
    approvalResolversRef.current.delete(nodeId);
  }, []);

  const reject = useCallback((nodeId: string) => {
    approvalResolversRef.current.get(nodeId)?.('failed');
    approvalResolversRef.current.delete(nodeId);
  }, []);

  const run = useCallback(() => {
    const token = (runTokenRef.current += 1);
    approvalResolversRef.current.clear();
    setNodes((current) =>
      current.map((node) => ({ ...node, data: { ...node.data, status: 'idle' } }))
    );
    setEdges((current) =>
      current.map((edge) => ({ ...edge, data: { ...edge.data, state: 'idle' } }))
    );
    setIsRunning(true);

    const nodeById = new Map(nodes.map((node) => [node.id, node]));
    const { childEdges, parentEdges, expectedParents } = buildActiveGraph(nodes, edges);
    const arrivedParents = new Map<string, number>();
    let pending = 0;

    const isCurrent = () => runTokenRef.current === token;

    function finishBranch() {
      pending -= 1;
      if (pending === 0 && isCurrent()) setIsRunning(false);
    }

    function skipDescendants(nodeId: string) {
      const queue = (childEdges.get(nodeId) ?? []).map((edge) => edge.target);
      const seen = new Set<string>();
      while (queue.length > 0) {
        const id = queue.shift();
        if (!id || seen.has(id)) continue;
        seen.add(id);
        setNodeStatus(id, 'skipped');
        for (const edge of childEdges.get(id) ?? []) queue.push(edge.target);
      }
    }

    async function visit(nodeId: string) {
      const node = nodeById.get(nodeId);
      if (!node || !isCurrent()) return;

      setNodeStatus(nodeId, 'running');
      await delay(RUN_DELAY_MS);
      if (!isCurrent()) return;

      let outcome: StageOutcome = 'success';
      const config = node.data.config;
      if (config.kind === 'runnable') {
        outcome = config.outcome;
      } else if (config.kind === 'approval') {
        outcome = await new Promise<StageOutcome>((resolve) => {
          approvalResolversRef.current.set(nodeId, resolve);
        });
        if (!isCurrent()) return;
      }

      setNodeStatus(nodeId, outcome);
      for (const edge of parentEdges.get(nodeId) ?? []) setEdgeState(edge.id, outcome);

      if (outcome === 'failed') {
        skipDescendants(nodeId);
        finishBranch();
        return;
      }

      const outgoing = childEdges.get(nodeId) ?? [];
      for (const edge of outgoing) {
        setEdgeState(edge.id, 'running');
        const arrived = (arrivedParents.get(edge.target) ?? 0) + 1;
        arrivedParents.set(edge.target, arrived);
        if (arrived === (expectedParents.get(edge.target) ?? 1)) {
          pending += 1;
          void visit(edge.target);
        }
      }
      finishBranch();
    }

    const triggerIds = nodes.filter((node) => node.type === 'trigger').map((node) => node.id);
    if (triggerIds.length === 0) {
      setIsRunning(false);
      return;
    }
    pending = triggerIds.length;
    for (const id of triggerIds) void visit(id);
  }, [nodes, edges, setNodes, setEdges, setNodeStatus, setEdgeState]);

  return { isRunning, run, resetStatuses, approve, reject };
}
