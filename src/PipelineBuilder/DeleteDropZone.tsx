import { forwardRef } from 'react';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DeleteDropZoneProps {
  visible: boolean;
  active: boolean;
}

export const DeleteDropZone = forwardRef<HTMLDivElement, DeleteDropZoneProps>(
  ({ visible, active }, ref) => {
    return (
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 z-[2] flex justify-center px-16 pb-6 transition-all duration-200',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        )}
      >
        <div
          ref={ref}
          className={cn(
            'flex h-28 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-destructive/40 bg-destructive/10 text-destructive/80 backdrop-blur-sm transition-colors duration-150',
            active && 'border-destructive bg-destructive/20 text-destructive'
          )}
          style={{
            animation: active ? 'delete-zone-glow 1.1s ease-in-out infinite' : undefined,
          }}
        >
          <Trash2 className='size-5' />
          <span className='text-sm font-medium'>Delete node</span>
        </div>
      </div>
    );
  }
);

DeleteDropZone.displayName = 'DeleteDropZone';
