import type { DragEvent } from 'react';
import {
  PALETTE_STAGE_TYPES,
  STAGE_DESCRIPTIONS,
  STAGE_ICONS,
  STAGE_LABELS,
} from '@/PipelineBuilder/PipelineBuilder.constants';
import type { StageType } from '@/PipelineBuilder/PipelineBuilder.types';

export const STAGE_DRAG_TYPE = 'application/pipelineflow-stage-type';

function handleDragStart(event: DragEvent<HTMLDivElement>, stageType: StageType) {
  event.dataTransfer.setData(STAGE_DRAG_TYPE, stageType);
  event.dataTransfer.effectAllowed = 'move';
}

export function StagePalette() {
  return (
    <aside className='flex w-56 shrink-0 flex-col gap-2 overflow-y-auto border-r border-border bg-card/40 p-3'>
      <h2 className='px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
        Stages
      </h2>
      {PALETTE_STAGE_TYPES.map((stageType) => {
        const Icon = STAGE_ICONS[stageType];

        return (
          <div
            key={stageType}
            draggable
            onDragStart={(event) => handleDragStart(event, stageType)}
            className='flex cursor-grab items-start gap-2 rounded-md border border-border bg-card p-2.5 shadow-sm transition-colors hover:bg-accent active:cursor-grabbing'
          >
            <Icon className='mt-0.5 size-4 shrink-0 text-muted-foreground' />
            <div className='flex flex-col'>
              <span className='text-sm font-medium leading-tight'>{STAGE_LABELS[stageType]}</span>
              <span className='text-xs text-muted-foreground'>{STAGE_DESCRIPTIONS[stageType]}</span>
            </div>
          </div>
        );
      })}
    </aside>
  );
}
