import React from 'react';
import { Pause, Play } from 'lucide-react';

interface PlayToggleProps {
  autoplaying: boolean;
  onToggle: () => void;
  className?: string;
}

/** The pause/play button every demo has in its top bar. */
const PlayToggle: React.FC<PlayToggleProps> = ({ autoplaying, onToggle, className = '' }) => {
  const Icon = autoplaying ? Pause : Play;
  return (
    <button
      type="button"
      onClick={(e) => {
        // A click anywhere else in a demo takes it over; this one must not
        e.stopPropagation();
        onToggle();
      }}
      aria-label={autoplaying ? 'Pause demo' : 'Play demo'}
      className={`inline-flex h-11 w-9 shrink-0 items-center justify-center rounded-[6px] transition-colors duration-150 cursor-pointer -outline-offset-4 ${className}`}
    >
      <Icon className="h-3.5 w-3.5 stroke-[1.5]" />
    </button>
  );
};

export default PlayToggle;
