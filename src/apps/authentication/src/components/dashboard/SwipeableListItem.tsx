import React, { useState, useRef } from 'react';
import { Trash2 } from 'lucide-react';

interface SwipeableListItemProps {
  id: string;
  onDelete: () => void;
  children: React.ReactNode;
  deleteLabel?: string;
}

export const SwipeableListItem: React.FC<SwipeableListItemProps> = ({
  id,
  onDelete,
  children,
  deleteLabel = 'Delete',
}) => {
  const [offsetX, setOffsetX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const startXRef = useRef<number | null>(null);

  const SWIPE_THRESHOLD = -84;

  const handlePointerDown = (e: React.PointerEvent) => {
    // Do not hijack button clicks
    if ((e.target as HTMLElement).closest('button')) return;
    startXRef.current = e.clientX;
    setIsSwiping(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isSwiping || startXRef.current === null) return;
    const deltaX = e.clientX - startXRef.current;
    // Allow left swipe up to -110px
    if (deltaX < 0) {
      setOffsetX(Math.max(-110, deltaX));
    } else if (offsetX < 0) {
      setOffsetX(Math.min(0, offsetX + deltaX));
    }
  };

  const handlePointerUp = () => {
    if (!isSwiping) return;
    setIsSwiping(false);
    startXRef.current = null;
    if (offsetX <= SWIPE_THRESHOLD) {
      onDelete();
      setOffsetX(0);
    } else if (offsetX < -36) {
      setOffsetX(-88);
    } else {
      setOffsetX(0);
    }
  };

  return (
    <div
      id={id}
      className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-rose-600 select-none"
    >
      {/* Revealed Swipe-to-Delete Backdrop */}
      <div className="absolute inset-y-0 right-0 flex items-center justify-end pr-4 gap-1.5 text-white font-bold text-xs">
        <button
          type="button"
          onClick={onDelete}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 transition-colors cursor-pointer"
          aria-label={deleteLabel}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{deleteLabel}</span>
        </button>
      </div>

      {/* Foreground Draggable Content */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          transform: `translateX(${offsetX}px)`,
          touchAction: 'pan-y',
        }}
        className={`relative bg-white dark:bg-[#0B1E33] transition-transform ${
          isSwiping ? 'duration-0 cursor-grabbing' : 'duration-200 ease-out cursor-grab'
        }`}
      >
        {children}
      </div>
    </div>
  );
};
