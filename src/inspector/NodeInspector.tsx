import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Trash2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { NodeStatusBadge } from '@/nodes/NodeStatusBadge';
import type {
  ConditionalBranch,
  PipelineNode,
  PipelineNodeData,
  StageOutcome,
} from '@/PipelineBuilder/PipelineBuilder.types';

interface NodeInspectorProps {
  node: PipelineNode | null;
  onClose: () => void;
  onLabelChange: (nodeId: string, label: string) => void;
  onOutcomeChange: (nodeId: string, outcome: StageOutcome) => void;
  onApproverChange: (nodeId: string, approver: string) => void;
  onConditionChange: (nodeId: string, condition: string) => void;
  onBranchChange: (nodeId: string, branch: ConditionalBranch) => void;
  onApprove: (nodeId: string) => void;
  onReject: (nodeId: string) => void;
  onDelete: (nodeId: string) => void;
}

export function NodeInspector({
  node,
  onClose,
  onLabelChange,
  onOutcomeChange,
  onApproverChange,
  onConditionChange,
  onBranchChange,
  onApprove,
  onReject,
  onDelete,
}: NodeInspectorProps) {
  const data: PipelineNodeData | undefined = node?.data;
  const config = data?.config;
  const awaitingApproval = config?.kind === 'approval' && data?.status === 'running';

  return (
    <Sheet open={node !== null} onOpenChange={(open) => !open && onClose()} modal={false}>
      <SheetContent
        side='right'
        className='w-80'
        showOverlay={false}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <SheetHeader>
          <SheetTitle>{data ? data.label : 'Stage'}</SheetTitle>
          <SheetDescription>Edit this stage&apos;s settings.</SheetDescription>
        </SheetHeader>

        {node && data && config && (
          <div className='flex flex-col gap-4 px-4'>
            <NodeStatusBadge status={data.status} />

            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='stage-label'>Label</Label>
              <Input
                id='stage-label'
                value={data.label}
                onChange={(event) => onLabelChange(node.id, event.target.value)}
              />
            </div>

            {config.kind === 'runnable' && (
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='stage-outcome'>Simulated outcome</Label>
                <Select
                  value={config.outcome}
                  onValueChange={(value) => onOutcomeChange(node.id, value as StageOutcome)}
                >
                  <SelectTrigger id='stage-outcome'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='success'>Success</SelectItem>
                    <SelectItem value='failed'>Fail</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {config.kind === 'approval' && (
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='stage-approver'>Approver</Label>
                <Input
                  id='stage-approver'
                  value={config.approver}
                  onChange={(event) => onApproverChange(node.id, event.target.value)}
                />
              </div>
            )}

            {config.kind === 'conditional' && (
              <>
                <div className='flex flex-col gap-1.5'>
                  <Label htmlFor='stage-condition'>Condition</Label>
                  <Input
                    id='stage-condition'
                    value={config.condition}
                    onChange={(event) => onConditionChange(node.id, event.target.value)}
                  />
                </div>
                <div className='flex flex-col gap-1.5'>
                  <Label htmlFor='stage-branch'>Simulated branch</Label>
                  <Select
                    value={config.branch}
                    onValueChange={(value) => onBranchChange(node.id, value as ConditionalBranch)}
                  >
                    <SelectTrigger id='stage-branch'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='true'>true</SelectItem>
                      <SelectItem value='false'>false</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {awaitingApproval && (
              <SheetFooter className='flex-row gap-2 px-0'>
                <Button className='flex-1' onClick={() => onApprove(node.id)}>
                  Approve
                </Button>
                <Button className='flex-1' variant='destructive' onClick={() => onReject(node.id)}>
                  Reject
                </Button>
              </SheetFooter>
            )}

            <div className='mt-auto border-t border-border pt-4'>
              <Button variant='destructive' className='w-full' onClick={() => onDelete(node.id)}>
                <Trash2 className='size-4' />
                Delete stage
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
