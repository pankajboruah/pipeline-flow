import { Play, RotateCcw, SquarePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { PresetName } from '@/presets';

interface PipelineToolbarProps {
  isRunning: boolean;
  onRun: () => void;
  onReset: () => void;
  onNew: () => void;
  presetNames: PresetName[];
  onLoadPreset: (name: PresetName) => void;
}

export function PipelineToolbar({
  isRunning,
  onRun,
  onReset,
  onNew,
  presetNames,
  onLoadPreset,
}: PipelineToolbarProps) {
  return (
    <div className='flex items-center gap-2 border-b border-border bg-card/40 px-3 py-2'>
      <Button size='sm' onClick={onRun} disabled={isRunning}>
        <Play className='size-4' />
        Run
      </Button>
      <Button size='sm' variant='secondary' onClick={onReset}>
        <RotateCcw className='size-4' />
        Reset
      </Button>
      <Button size='sm' variant='secondary' onClick={onNew}>
        <SquarePlus className='size-4' />
        New
      </Button>

      <div className='ml-auto flex items-center gap-2'>
        <span className='text-xs text-muted-foreground'>Load example</span>
        <Select onValueChange={(value) => onLoadPreset(value as PresetName)}>
          <SelectTrigger size='sm' className='w-56'>
            <SelectValue placeholder='Choose a pipeline' />
          </SelectTrigger>
          <SelectContent>
            {presetNames.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
