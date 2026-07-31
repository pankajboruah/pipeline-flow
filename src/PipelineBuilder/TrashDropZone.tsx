import { forwardRef } from 'react';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TrashDropZoneProps {
  active: boolean;
}

export const TrashDropZone = forwardRef<HTMLDivElement, TrashDropZoneProps>(({ active }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        'flex items-center justify-center rounded-full border border-border bg-card p-3 text-muted-foreground shadow-sm transition-transform duration-150',
        active && 'scale-125 border-destructive bg-destructive/10 text-destructive'
      )}
    >
      <Trash2 className='size-5' />
    </div>
  );
});

TrashDropZone.displayName = 'TrashDropZone';
