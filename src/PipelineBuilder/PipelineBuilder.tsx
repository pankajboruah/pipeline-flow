import {
  useCallback,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  addEdge,
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { TriggerNode } from '@/nodes/TriggerNode';
import { StageNode } from '@/nodes/StageNode';
import { ConditionalNode } from '@/nodes/ConditionalNode';
import { PipelineEdge } from '@/edges/PipelineEdge';
import { StagePalette, STAGE_DRAG_TYPE } from '@/palette/StagePalette';
import { NodeInspector } from '@/inspector/NodeInspector';
import { PipelineToolbar } from './PipelineToolbar';
import { DeleteDropZone } from './DeleteDropZone';
import { usePipelineSimulation } from '@/hooks/usePipelineSimulation';
import { loadPersistedPipeline, usePersistPipeline } from '@/hooks/useLocalStoragePersistence';
import { defaultConfigForType, STAGE_LABELS } from './PipelineBuilder.constants';
import { PRESETS, type PresetName } from '@/presets';
import { nodeAppPipeline } from '@/presets/nodeAppPipeline';
import type {
  ConditionalBranch,
  PipelineNode,
  StageOutcome,
  StageType,
} from './PipelineBuilder.types';

function getClientPoint(event: MouseEvent | TouchEvent) {
  if ('clientX' in event) return { x: event.clientX, y: event.clientY };

  const touch = event.touches[0] ?? event.changedTouches[0];
  return { x: touch.clientX, y: touch.clientY };
}

const nodeTypes = {
  trigger: TriggerNode,
  build: StageNode,
  test: StageNode,
  approval: StageNode,
  deploy: StageNode,
  parallel: StageNode,
  conditional: ConditionalNode,
};

const edgeTypes = {
  pipeline: PipelineEdge,
};

const initialPipeline = loadPersistedPipeline() ?? nodeAppPipeline;

function PipelineBuilderCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialPipeline.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialPipeline.edges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [edgeMenu, setEdgeMenu] = useState<{ x: number; y: number; edgeId: string } | null>(null);
  const [pendingDeleteNodeId, setPendingDeleteNodeId] = useState<string | null>(null);
  const [isDraggingNode, setIsDraggingNode] = useState(false);
  const [isOverDeleteZone, setIsOverDeleteZone] = useState(false);
  const deleteZoneRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  usePersistPipeline(nodes, edges);
  const { isRunning, run, resetStatuses, approve, reject } = usePipelineSimulation(
    nodes,
    edges,
    setNodes,
    setEdges
  );

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((current) =>
        addEdge(
          {
            ...connection,
            type: 'pipeline',
            data: {
              state: 'idle',
              branch: connection.sourceHandle as ConditionalBranch | undefined,
            },
          },
          current
        )
      ),
    [setEdges]
  );

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const stageType = event.dataTransfer.getData(STAGE_DRAG_TYPE) as StageType | '';
      if (!stageType) return;

      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      const newNode: PipelineNode = {
        id: crypto.randomUUID(),
        type: stageType,
        position,
        data: {
          label: STAGE_LABELS[stageType],
          status: 'idle',
          config: defaultConfigForType(stageType),
        },
      };
      setNodes((current) => [...current, newNode]);
    },
    [screenToFlowPosition, setNodes]
  );

  const onNodeClick = useCallback((_event: ReactMouseEvent, node: PipelineNode) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setEdgeMenu(null);
  }, []);

  const onEdgeContextMenu = useCallback((event: ReactMouseEvent, edge: { id: string }) => {
    event.preventDefault();
    setEdgeMenu({ x: event.clientX, y: event.clientY, edgeId: edge.id });
  }, []);

  const deleteEdge = useCallback(
    (edgeId: string) => {
      setEdges((current) => current.filter((edge) => edge.id !== edgeId));
      setEdgeMenu(null);
    },
    [setEdges]
  );

  const deleteNodeImmediately = useCallback(
    (nodeId: string) => {
      setNodes((current) => current.filter((node) => node.id !== nodeId));
      setEdges((current) =>
        current.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
      );
      setSelectedNodeId((current) => (current === nodeId ? null : current));
    },
    [setNodes, setEdges]
  );

  const requestDeleteNode = useCallback(
    (nodeId: string) => {
      const hasConnections = edges.some((edge) => edge.source === nodeId || edge.target === nodeId);
      if (hasConnections) {
        setPendingDeleteNodeId(nodeId);
      } else {
        deleteNodeImmediately(nodeId);
      }
    },
    [edges, deleteNodeImmediately]
  );

  const confirmDeleteNode = useCallback(() => {
    if (pendingDeleteNodeId) deleteNodeImmediately(pendingDeleteNodeId);
    setPendingDeleteNodeId(null);
  }, [pendingDeleteNodeId, deleteNodeImmediately]);

  const isPointerOverRect = useCallback(
    (ref: React.RefObject<HTMLDivElement | null>, x: number, y: number) => {
      const rect = ref.current?.getBoundingClientRect();
      if (!rect) return false;

      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    },
    []
  );

  const onNodeDragStart = useCallback(() => {
    setIsDraggingNode(true);
  }, []);

  const onNodeDrag = useCallback(
    (event: MouseEvent | TouchEvent) => {
      const point = getClientPoint(event);
      setIsOverDeleteZone(isPointerOverRect(deleteZoneRef, point.x, point.y));
    },
    [isPointerOverRect]
  );

  const onNodeDragStop = useCallback(
    (event: MouseEvent | TouchEvent, node: PipelineNode) => {
      const point = getClientPoint(event);
      if (isPointerOverRect(deleteZoneRef, point.x, point.y)) {
        requestDeleteNode(node.id);
      }

      setIsDraggingNode(false);
      setIsOverDeleteZone(false);
    },
    [isPointerOverRect, requestDeleteNode]
  );

  const updateNodeData = useCallback(
    (nodeId: string, updater: (node: PipelineNode) => PipelineNode) => {
      setNodes((current) => current.map((node) => (node.id === nodeId ? updater(node) : node)));
    },
    [setNodes]
  );

  const onLabelChange = useCallback(
    (nodeId: string, label: string) =>
      updateNodeData(nodeId, (node) => ({ ...node, data: { ...node.data, label } })),
    [updateNodeData]
  );

  const onOutcomeChange = useCallback(
    (nodeId: string, outcome: StageOutcome) =>
      updateNodeData(nodeId, (node) =>
        node.data.config.kind === 'runnable'
          ? { ...node, data: { ...node.data, config: { ...node.data.config, outcome } } }
          : node
      ),
    [updateNodeData]
  );

  const onApproverChange = useCallback(
    (nodeId: string, approver: string) =>
      updateNodeData(nodeId, (node) =>
        node.data.config.kind === 'approval'
          ? { ...node, data: { ...node.data, config: { ...node.data.config, approver } } }
          : node
      ),
    [updateNodeData]
  );

  const onConditionChange = useCallback(
    (nodeId: string, condition: string) =>
      updateNodeData(nodeId, (node) =>
        node.data.config.kind === 'conditional'
          ? { ...node, data: { ...node.data, config: { ...node.data.config, condition } } }
          : node
      ),
    [updateNodeData]
  );

  const onBranchChange = useCallback(
    (nodeId: string, branch: ConditionalBranch) =>
      updateNodeData(nodeId, (node) =>
        node.data.config.kind === 'conditional'
          ? { ...node, data: { ...node.data, config: { ...node.data.config, branch } } }
          : node
      ),
    [updateNodeData]
  );

  const onNew = useCallback(() => {
    setSelectedNodeId(null);
    setNodes([]);
    setEdges([]);
  }, [setNodes, setEdges]);

  const onLoadPreset = useCallback(
    (name: PresetName) => {
      const preset = structuredClone(PRESETS[name]);
      setSelectedNodeId(null);
      setNodes(preset.nodes);
      setEdges(preset.edges);
    },
    [setNodes, setEdges]
  );

  const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? null;
  const pendingDeleteNode = nodes.find((node) => node.id === pendingDeleteNodeId) ?? null;
  const pendingDeleteConnectionCount = pendingDeleteNodeId
    ? edges.filter(
        (edge) => edge.source === pendingDeleteNodeId || edge.target === pendingDeleteNodeId
      ).length
    : 0;

  return (
    <div className='flex h-screen w-screen flex-col'>
      <PipelineToolbar
        isRunning={isRunning}
        onRun={run}
        onReset={resetStatuses}
        onNew={onNew}
        presetNames={Object.keys(PRESETS) as PresetName[]}
        onLoadPreset={onLoadPreset}
      />
      <div className='flex flex-1 overflow-hidden'>
        <StagePalette />
        <div className='relative flex-1' onDragOver={onDragOver} onDrop={onDrop}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onEdgeContextMenu={onEdgeContextMenu}
            onNodeDragStart={onNodeDragStart}
            onNodeDrag={onNodeDrag}
            onNodeDragStop={onNodeDragStop}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultEdgeOptions={{ type: 'pipeline' }}
            colorMode='dark'
            fitView
          >
            <Background />
            <Controls />
            <MiniMap position='top-right' pannable zoomable />
            <DeleteDropZone
              ref={deleteZoneRef}
              visible={isDraggingNode}
              active={isOverDeleteZone}
            />
          </ReactFlow>

          {edgeMenu && (
            <DropdownMenu open onOpenChange={(open) => !open && setEdgeMenu(null)}>
              <DropdownMenuTrigger asChild>
                <div style={{ position: 'fixed', left: edgeMenu.x, top: edgeMenu.y }} />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem variant='destructive' onClick={() => deleteEdge(edgeMenu.edgeId)}>
                  Delete connection
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <NodeInspector
          node={selectedNode}
          onClose={() => setSelectedNodeId(null)}
          onLabelChange={onLabelChange}
          onOutcomeChange={onOutcomeChange}
          onApproverChange={onApproverChange}
          onConditionChange={onConditionChange}
          onBranchChange={onBranchChange}
          onApprove={approve}
          onReject={reject}
          onDelete={requestDeleteNode}
        />
      </div>

      <AlertDialog
        open={pendingDeleteNodeId !== null}
        onOpenChange={(open) => !open && setPendingDeleteNodeId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &quot;{pendingDeleteNode?.data.label}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              This stage has {pendingDeleteConnectionCount}{' '}
              {pendingDeleteConnectionCount === 1 ? 'connection' : 'connections'}. Deleting it will
              also remove{' '}
              {pendingDeleteConnectionCount === 1 ? 'that connection' : 'those connections'}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant='destructive' onClick={confirmDeleteNode}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function PipelineBuilder() {
  return (
    <ReactFlowProvider>
      <PipelineBuilderCanvas />
    </ReactFlowProvider>
  );
}
